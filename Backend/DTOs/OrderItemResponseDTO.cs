namespace BookStore.DTOs
{
    public class OrderItemResponseDTO
    {
        public int OrderItemId { get; set; }
        public int Quantity { get; set; }
        public int BookId { get; set; }
        public string BookTitle { get; set; }
        public ICollection<string> Authors { get; set; } = [];
        public double LineTotal { get; set; }
        public double DiscountedPercentage { get; set; }
        public double DiscountedLineTotal { get; set; }
    }
}
