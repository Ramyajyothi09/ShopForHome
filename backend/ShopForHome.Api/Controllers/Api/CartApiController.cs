using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.User;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers.Api
{
    [ApiController]
    [Route("api/cart")]
    [Authorize]
    public class CartApiController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public CartApiController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string GetUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new UnauthorizedAccessException("User not found");
        }

        // GET: api/cart
        [HttpGet]
        public IActionResult GetCart()
        {
            var userId = GetUserId();
            var cartItems = _context.CartItems
                .Include(ci => ci.Product)
                .ThenInclude(p => p.Category)
                .Where(ci => ci.Cart.UserId == userId)
                .Select(ci => new
                {
                    cartItemId = ci.CartItemId,
                    productId = ci.ProductId,
                    quantity = ci.Quantity,
                    product = new
                    {
                        productId = ci.Product.ProductId,
                        name = ci.Product.Name,
                        price = ci.Product.Price,
                        description = ci.Product.Description,
                        imageUrl = ci.Product.ImageUrl,
                        rating = ci.Product.Rating,
                        category = new
                        {
                            categoryId = ci.Product.Category.CategoryId,
                            name = ci.Product.Category.Name
                        }
                    }
                })
                .ToList();

            return Ok(cartItems);
        }

        // POST: api/cart/items
        [HttpPost("items")]
        public IActionResult AddToCart([FromBody] AddToCartDto dto)
        {
            if (dto.ProductId <= 0 || dto.Quantity <= 0)
                return BadRequest(new { message = "Invalid product or quantity" });

            var userId = GetUserId();
            var product = _context.Products.Find(dto.ProductId);
            if (product == null) return NotFound("Product not found");

            var cart = _context.Carts.Include(c => c.CartItems)
                .FirstOrDefault(c => c.UserId == userId);

            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                _context.Carts.Add(cart);
                _context.SaveChanges();
            }

            var existingItem = cart.CartItems.FirstOrDefault(ci => ci.ProductId == dto.ProductId);
            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
            }
            else
            {
                var cartItem = new CartItem
                {
                    CartId = cart.CartId,
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity
                };
                _context.CartItems.Add(cartItem);
            }

            _context.SaveChanges();
            return Ok(new { message = "Item added to cart",item=dto });
        }

        // PUT: api/cart/items/{productId}
        [HttpPut("items/{productId}")]
        public IActionResult UpdateCartItem(int productId, [FromBody] UpdateQuantityDto dto)
        {
            if (dto.Quantity <= 0) return BadRequest(new { message = "Quantity must be positive" });

            var userId = GetUserId();
            var cart = _context.Carts.Include(c => c.CartItems)
                .FirstOrDefault(c => c.UserId == userId);

            if (cart == null) return NotFound("Cart not found");

            var item = cart.CartItems.FirstOrDefault(ci => ci.ProductId == productId);
            if (item == null) return NotFound("Item not found in cart");

            item.Quantity = dto.Quantity;
            _context.SaveChanges();

            return Ok(new { message = "Quantity updated" , item=item});
        }

        // DELETE: api/cart/items/{productId}
        [HttpDelete("items/{productId}")]
        public IActionResult RemoveFromCart(int productId)
        {
            var userId = GetUserId();
            var cart = _context.Carts.Include(c => c.CartItems)
                .FirstOrDefault(c => c.UserId == userId);

            if (cart == null) return NotFound("Cart not found");

            var item = cart.CartItems.FirstOrDefault(ci => ci.ProductId == productId);
            if (item == null) return NotFound("Item not found in cart");

            _context.CartItems.Remove(item);
            _context.SaveChanges();

            return Ok(new { message = "Item removed from cart" ,item=item });
        }
    }

    public class AddToCartDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;
    }

    public class UpdateQuantityDto
    {
        public int Quantity { get; set; }
    }
}
