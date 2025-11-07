namespace BookStore.DTOs
{
    public class OrderResponseDTO
    {
        public int OrderId { get; set; }
        public long UserId { get; set; }
        public UserResponseDTO User { get; set; }
        public required double TotalAmount { get; set; }
        public required double TotalAmountWithIndividualBooksDiscount { get; set; }
        public required double DiscountedPercentage { get; set; }
        public required double FinalTotal { get; set; }
        public int ClaimCode { get; set; }
        public int TotalItems { get; set; }
        public string OrderStatus { get; set; }
        public DateTime OrderDate { get; set; }
        public ICollection<OrderItemResponseDTO> OrderItems { get; set; } = [];

    }
}
