using System.Collections.Generic;

namespace ShopForHome.Api.Models.User
{
    public class Wishlist
    {
        public int WishlistId { get; set; }
        public string UserId { get; set; }
        public User ?User { get; set; }
        public ICollection<WishlistItem> ?WishlistItems { get; set; }
    }
}
