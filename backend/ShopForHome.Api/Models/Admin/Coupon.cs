using System;

namespace ShopForHome.Api.Models.Admin
{
    public class Coupon
    {
        public int CouponId { get; set; }
        public string ?Code { get; set; }
        public int DiscountPercentage { get; set; }
        public DateTime ExpiryDate { get; set; }

        // Optional: Assign to specific user
        public string? UserId { get; set; }
        public User.User ?User { get; set; }
    }
}
