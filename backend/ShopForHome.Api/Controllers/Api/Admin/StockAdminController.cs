using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers.Api.Admin
{
    [ApiController]
    [Route("api/admin/stock")]
    [Authorize]
    public class StockAdminController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public StockAdminController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }

        // GET: api/admin/stock
        [HttpGet]
        public IActionResult GetAllStock()
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var products = _context.Products
                .Include(p => p.Category)
                .Select(p => new
                {
                    p.ProductId,
                    p.Name,
                    p.Description,
                    p.Stock,
                    p.Price,
                    p.ImageUrl,
                    category = p.Category.Name,
                    isLowStock = p.Stock < 10
                })
                .ToList();

            return Ok(products);
        }

        // GET: api/admin/stock/low
        [HttpGet("low")]
        public IActionResult GetLowStock()
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var lowStockProducts = _context.Products
                .Include(p => p.Category)
                .Where(p => p.Stock < 10)
                .Select(p => new
                {
                    p.ProductId,
                    p.Name,
                    p.Description,
                    p.Stock,
                    p.Price,
                    p.ImageUrl,
                    category = p.Category.Name
                })
                .ToList();

            return Ok(new
            {
                count = lowStockProducts.Count,
                products = lowStockProducts
            });
        }

        // PUT: api/admin/stock/{productId}
        [HttpPut("{productId}")]
        public IActionResult UpdateStock(int productId, [FromBody] UpdateStockDto dto)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var product = _context.Products.Find(productId);
            if (product == null) return NotFound("Product not found");

            if (dto.Stock < 0) return BadRequest("Stock cannot be negative");

            product.Stock = dto.Stock;
            _context.SaveChanges();

            return Ok(new { message = "Stock updated successfully", productId, newStock = dto.Stock });
        }

        // PUT: api/admin/stock/{productId}/add
        [HttpPut("{productId}/add")]
        public IActionResult AddStock(int productId, [FromBody] AddStockDto dto)
        {
            var currentUserRole = GetUserRole();
            if (currentUserRole != "Admin" && currentUserRole != "SuperAdmin")
                return Forbid();

            var product = _context.Products.Find(productId);
            if (product == null) return NotFound("Product not found");

            if (dto.Quantity <= 0) return BadRequest("Quantity must be positive");

            product.Stock += dto.Quantity;
            _context.SaveChanges();

            return Ok(new { message = "Stock added successfully", productId, addedQuantity = dto.Quantity, newStock = product.Stock });
        }
    }

    public class UpdateStockDto
    {
        public int Stock { get; set; }
    }

    public class AddStockDto
    {
        public int Quantity { get; set; }
    }
}
