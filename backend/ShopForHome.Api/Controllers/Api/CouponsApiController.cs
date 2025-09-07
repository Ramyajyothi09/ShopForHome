using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models.Admin;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers.Api
{
    [ApiController]
    [Route("api/coupons")]
    public class CouponsApiController : ControllerBase
    {
        private readonly ShopForHomeDbContext _context;

        public CouponsApiController(ShopForHomeDbContext context)
        {
            _context = context;
        }

        private string? GetUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        // GET: api/coupons
        [HttpGet]
        public IActionResult GetCoupons()
        {
            var userId = GetUserId();
            var coupons = _context.Coupons
                .Where(c => c.ExpiryDate > DateTime.Now &&
                           (c.UserId == null || c.UserId == userId))
                .ToList();

            return Ok(coupons);
        }

        // POST: api/coupons/validate
        [HttpPost("validate")]
        public IActionResult ValidateCoupon([FromBody] ValidateCouponDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Code))
                return BadRequest("Coupon code is required");

            var userId = GetUserId();
            var coupon = _context.Coupons
                .FirstOrDefault(c => c.Code == dto.Code &&
                                   c.ExpiryDate > DateTime.Now &&
                                   (c.UserId == null || c.UserId == userId));

            if (coupon == null)
                return NotFound("Invalid or expired coupon");

            return Ok(new
            {
                coupon.CouponId,
                coupon.Code,
                coupon.DiscountPercentage,
                coupon.ExpiryDate
            });
        }
    }

    public class ValidateCouponDto
    {
        public string Code { get; set; } = string.Empty;
    }
}
