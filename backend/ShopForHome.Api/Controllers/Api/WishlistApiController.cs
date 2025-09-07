using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.User;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers.Api
{
    [ApiController]
    [Route("api/wishlist")]
    [Authorize]
    public class WishlistApiController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public WishlistApiController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string GetUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException("User not found");
        }

        // GET: api/wishlist
        [HttpGet]
        public IActionResult GetWishlist()
        {
            var userId = GetUserId();
            var wishlist = _context.Wishlists
                .Include(w => w.WishlistItems)
                .ThenInclude(wi => wi.Product)
                .ThenInclude(p => p.Category)
                .FirstOrDefault(w => w.UserId == userId);

            if (wishlist == null)
            {
                return Ok(new WishlistDto { WishlistItems = new List<WishlistItemDto>() });
            }

            var wishlistDto = new WishlistDto
            {
                WishlistId = wishlist.WishlistId,
                UserId = wishlist.UserId,
                WishlistItems = wishlist.WishlistItems.Select(wi => new WishlistItemDto
                {
                    WishlistItemId = wi.WishlistItemId,
                    ProductId = wi.ProductId,
                    Product = new ProductDto
                    {
                        ProductId = wi.Product.ProductId,
                        Name = wi.Product.Name,
                        Price = wi.Product.Price,
                        Description = wi.Product.Description,
                        ImageUrl = wi.Product.ImageUrl,
                        Rating = wi.Product.Rating,
                        Category = new CategoryDto
                        {
                            CategoryId = wi.Product.Category.CategoryId,
                            Name = wi.Product.Category.Name
                        }
                    }
                }).ToList()
            };

            return Ok(wishlistDto);
        }

        // POST: api/wishlist/items
        [HttpPost("items")]
        public IActionResult AddToWishlist([FromBody] AddToWishlistDto dto)
        {
            if (dto.ProductId <= 0) return BadRequest(new { message = "Invalid product" });

            var userId = GetUserId();
            var product = _context.Products.Find(dto.ProductId);
            if (product == null) return NotFound("Product not found");

            var wishlist = _context.Wishlists.Include(w => w.WishlistItems)
                .FirstOrDefault(w => w.UserId == userId);

            if (wishlist == null)
            {
                wishlist = new Wishlist { UserId = userId };
                _context.Wishlists.Add(wishlist);
                _context.SaveChanges();
            }

            var existingItem = wishlist.WishlistItems.FirstOrDefault(wi => wi.ProductId == dto.ProductId);
            if (existingItem != null)
            {
                return BadRequest(new { message = "Item already in wishlist" });
            }

            var wishlistItem = new WishlistItem
            {
                WishlistId = wishlist.WishlistId,
                ProductId = dto.ProductId
            };
            _context.WishlistItems.Add(wishlistItem);
            _context.SaveChanges();

            return Ok(new { message = "Item added to wishlist" });
        }

        // DELETE: api/wishlist/items/{productId}
        [HttpDelete("items/{productId}")]
        public IActionResult RemoveFromWishlist(int productId)
        {
            var userId = GetUserId();
            var wishlist = _context.Wishlists.Include(w => w.WishlistItems)
                .FirstOrDefault(w => w.UserId == userId);

            if (wishlist == null) return NotFound("Wishlist not found");

            var item = wishlist.WishlistItems.FirstOrDefault(wi => wi.ProductId == productId);
            if (item == null) return NotFound("Item not found in wishlist");

            _context.WishlistItems.Remove(item);
            _context.SaveChanges();

            return Ok(new { message = "Item removed from wishlist" });
        }
    }

    public class AddToWishlistDto
    {
        public int ProductId { get; set; }
    }

    public class WishlistDto
    {
        public int WishlistId { get; set; }
        public string UserId { get; set; }
        public List<WishlistItemDto> WishlistItems { get; set; }
    }

    public class WishlistItemDto
    {
        public int WishlistItemId { get; set; }
        public int ProductId { get; set; }
        public ProductDto Product { get; set; }
    }

    public class ProductDto
    {
        public int ProductId { get; set; }
        public string Name { get; set; }
        public decimal Price { get; set; }
        public string Description { get; set; }
        public string ImageUrl { get; set; }
        public decimal Rating { get; set; }
        public CategoryDto Category { get; set; }
    }

    public class CategoryDto
    {
        public int CategoryId { get; set; }
        public string Name { get; set; }
    }
}
