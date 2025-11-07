namespace BookStore.DTOs
{
    public class CartItemResponseDTO
    {
        public int CartItemID { get; set; }
        public int BookId { get; set; }
        public BookResponseDTO Book { get; set; } 
        public long UserId { get; set; }
        public int Quantity { get; set; }
        public double LineTotal { get; set; }
        public double DiscountedPercentage { get; set; }
        public double DiscountedLineTotal { get; set; }
    }
}
