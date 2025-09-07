using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using ShopForHome.Api.Services;

namespace ShopForHome.Api.Controllers.Api.Admin
{
    [ApiController]
    [Route("api/admin/products")]
    public class ProductAdminController : ControllerBase
    {
        private readonly ProductSeederService _seederService;

        public ProductAdminController(ProductSeederService seederService)
        {
            _seederService = seederService;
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
    }
}
