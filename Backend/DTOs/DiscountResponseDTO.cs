namespace BookStore.DTOs
{
	public class DiscountResponseDTO
	{
        public required int DiscountId { get; set; }
        public required double DiscountPercentage { get; set; }
        public required DateTime StartDate { get; set; }
        public required DateTime EndDate { get; set; }
        public required int BookId { get; set; }
    }
}