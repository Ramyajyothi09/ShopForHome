using System.Collections.Generic;

namespace ShopForHome.Api.Models.User
{
    public class Cart
    {
        public int CartId { get; set; }
        public string UserId { get; set; }
        public User ?User { get; set; }
        public ICollection<CartItem> ?CartItems { get; set; }
    }
}
