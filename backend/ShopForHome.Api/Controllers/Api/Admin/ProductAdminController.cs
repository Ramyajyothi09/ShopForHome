using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using ShopForHome.Api.Services;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.Admin;
using System.Security.Claims;
using System.Globalization;

namespace ShopForHome.Api.Controllers.Api.Admin
{
    [ApiController]
    [Route("api/admin/products")]
    [Authorize]
    public class ProductAdminController : ControllerBase
    {
        private readonly ProductSeederService _seederService;
        private readonly ShopForHomeDbContext _context;

        public ProductAdminController(ProductSeederService seederService, ShopForHomeDbContext context)
        {
            _seederService = seederService;
            _context = context;
        }

        private string GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }

        [HttpPost("seed")]
        public async Task<IActionResult> SeedProducts()
        {
            var result = await _seederService.SeedProductsAsync();
            if (result.Contains("Failed") || result.Contains("No products"))
            {
                return BadRequest(new { message = result });
            }
            return Ok(new { message = result });
        }

        [HttpPost("bulk-upload")]
        public async Task<IActionResult> BulkUploadProducts(IFormFile file)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            if (file == null || file.Length == 0)
                return BadRequest(new { message = "No file uploaded" });

            if (!file.FileName.EndsWith(".csv"))
                return BadRequest(new { message = "Only CSV files are allowed" });

            var products = new List<Product>();
            var errors = new List<string>();

            using (var reader = new StreamReader(file.OpenReadStream()))
            {
                var header = await reader.ReadLineAsync();
                if (header == null || !header.ToLower().Contains("name") || !header.ToLower().Contains("price"))
                {
                    return BadRequest(new { message = "Invalid CSV format. Expected headers: Name, Description, Price, Stock, CategoryId, ImageUrl" });
                }

                string line;
                int lineNumber = 1;
                while ((line = await reader.ReadLineAsync()) != null)
                {
                    lineNumber++;
                    var values = line.Split(',');

                    if (values.Length < 5)
                    {
                        errors.Add($"Line {lineNumber}: Insufficient columns");
                        continue;
                    }

                    try
                    {
                        var product = new Product
                        {
                            Name = values[0].Trim(),
                            Description = values[1].Trim(),
                            Price = decimal.Parse(values[2].Trim(), CultureInfo.InvariantCulture),
                            Stock = int.Parse(values[3].Trim()),
                            CategoryId = int.Parse(values[4].Trim()),
                            ImageUrl = values.Length > 5 ? values[5].Trim() : null,
                            CreatedAt = DateTime.Now
                        };

                        // Validate category exists
                        var category = await _context.Categories.FindAsync(product.CategoryId);
                        if (category == null)
                        {
                            errors.Add($"Line {lineNumber}: Category ID {product.CategoryId} does not exist");
                            continue;
                        }

                        products.Add(product);
                    }
                    catch (Exception ex)
                    {
                        errors.Add($"Line {lineNumber}: {ex.Message}");
                    }
                }
            }

            if (products.Any())
            {
                await _context.Products.AddRangeAsync(products);
                await _context.SaveChangesAsync();
            }

            return Ok(new
            {
                message = $"Bulk upload completed. {products.Count} products added.",
                addedCount = products.Count,
                errors = errors.Any() ? errors : null
            });
        }
    }
}
