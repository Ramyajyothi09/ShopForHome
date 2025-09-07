namespace ShopForHome.Api.Models.Admin
{
    public class Product
    {
        public int ProductId { get; set; }
        public string ?Name { get; set; }
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public decimal Rating { get; set; } = 0;
        public int Stock { get; set; }
        public int CategoryId { get; set; }
        public Category ?Category { get; set; }
        public string? ImageUrl { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
