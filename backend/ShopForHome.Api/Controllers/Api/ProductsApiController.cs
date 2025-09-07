using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.Admin;
using System.Text.Json;

namespace ShopForHome.Api.Controllers.Api
{
    [ApiController]
    [Route("api/products")]
    public class ProductsApiController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public ProductsApiController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAllProducts(decimal? minPrice = null, decimal? maxPrice = null, decimal? minRating = null)
        {
            var query = _context.Products
                .Include(p => p.Category)
                .AsQueryable();

            if (minPrice.HasValue)
            {
                query = query.Where(p => p.Price >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(p => p.Price <= maxPrice.Value);
            }

            if (minRating.HasValue)
            {
                query = query.Where(p => p.Rating >= minRating.Value);
            }

            var products = query
                .Select(p => new
                {
                    id = p.ProductId,
                    title = p.Name,
                    price = p.Price,
                    description = p.Description,
                    category = p.Category.Name,
                    image = p.ImageUrl,
                    rating = new
                    {
                        rate = p.Rating,
                        count = 0 // Since we don't have count in our model
                    }
                })
                .ToList();

            var jsonOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                WriteIndented = false
            };

            return new JsonResult(products, jsonOptions);
        }

        [HttpGet("{id}")]
        public IActionResult GetProductById(int id)
        {
            var product = _context.Products
                .Include(p => p.Category)
                .Where(p => p.ProductId == id)
                .Select(p => new
                {
                    id = p.ProductId,
                    title = p.Name,
                    price = p.Price,
                    description = p.Description,
                    category = p.Category.Name,
                    image = p.ImageUrl,
                    rating = new
                    {
                        rate = p.Rating,
                        count = 0
                    }
                })
                .FirstOrDefault();

            if (product == null) return NotFound();

            var jsonOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                WriteIndented = false
            };

            return new JsonResult(product, jsonOptions);
        }

        [HttpGet("category/{categoryId}")]
        public IActionResult GetProductsByCategory(int categoryId, decimal? minPrice = null, decimal? maxPrice = null, decimal? minRating = null)
        {
            var query = _context.Products
                .Where(p => p.CategoryId == categoryId)
                .Include(p => p.Category)
                .AsQueryable();

            if (minPrice.HasValue)
            {
                query = query.Where(p => p.Price >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(p => p.Price <= maxPrice.Value);
            }

            if (minRating.HasValue)
            {
                query = query.Where(p => p.Rating >= minRating.Value);
            }

            var products = query
                .Select(p => new
                {
                    id = p.ProductId,
                    title = p.Name,
                    price = p.Price,
                    description = p.Description,
                    category = p.Category.Name,
                    image = p.ImageUrl,
                    rating = new
                    {
                        rate = p.Rating,
                        count = 0
                    }
                })
                .ToList();

            var jsonOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                WriteIndented = false
            };

            return new JsonResult(products, jsonOptions);
        }
    }
}
