namespace ShopForHome.Api.Models.User
{
    public class CartItem
    {
        public int CartItemId { get; set; }
        public int CartId { get; set; }
        public Cart? Cart { get; set; }

        public int ProductId { get; set; }
        public Admin.Product? Product { get; set; }

        public int Quantity { get; set; } = 1;
    }
}
