namespace BookStore.DTOs
{
	public class DiscountCreateDTO
	{
        public required double DiscountPercentage { get; set; }
        public required DateTime StartDate { get; set; }
        public required DateTime EndDate { get; set; }
        public required int BookId { get; set; }
    }
}