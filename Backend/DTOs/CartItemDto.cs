namespace BookStore.DTOs
{
    public class CartItemDto
    {
        public int BookId { get; set; }
        public int UserId { get; set; }
        public int Quantity { get; set; }
    }
}
