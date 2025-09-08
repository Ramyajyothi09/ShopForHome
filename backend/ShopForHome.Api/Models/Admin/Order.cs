using System;
using ShopForHome.Api.Models.User;

namespace ShopForHome.Api.Models.Admin
{
    public class Order
    {
        public int OrderId { get; set; }
        public string UserId { get; set; }
        public ShopForHome.Api.Models.User.User User { get; set; }
        public DateTime OrderDate { get; set; } = DateTime.Now;
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, Completed, Cancelled
        public ICollection<OrderItem> OrderItems { get; set; }
    }
}
