namespace ShopForHome.Api.Models.User
{
    public class WishlistItem
    {
        public int WishlistItemId { get; set; }
        public int WishlistId { get; set; }
        public Wishlist ?Wishlist { get; set; }

        public int ProductId { get; set; }
        public Admin.Product ?Product { get; set; }
    }
}
