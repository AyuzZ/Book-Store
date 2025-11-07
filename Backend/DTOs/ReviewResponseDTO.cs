namespace BookStore.DTOs
{
    public class ReviewResponseDTO
    {
        public required int ReviewId { get; set; }
        public required String ReviewText { get; set; }
        public required int Rating { get; set; }
        public required DateTime ReviewDate { get; set; }
        public required long UserId { get; set; }
        public required string UserName { get; set; }
        public required BookResponseDTO Book { get; set; }
    }
}