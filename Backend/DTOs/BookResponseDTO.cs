namespace BookStore.DTOs
{
    public class BookResponseDTO
    {
        public int BookId { get; set; }
        public required string Title { get; set; }
        public required string ISBN { get; set; }
        public required string Description { get; set; }
        public required double Price { get; set; }
        public required string Language { get; set; }
        public required string Format { get; set; }
        public required int StockQuantity { get; set; }
        public required string Availability { get; set; }
        public required DateTime PublishedDate { get; set; }
        public required DateTime AddedDate { get; set; }
        public required PublicationResponseDTO Publication { get; set; }
        public ICollection<AuthorResponseDTO> Authors { get; set; } = [];
        public ICollection<GenreResponseDTO> Genres { get; set; } = [];
        public required string ImageUrl { get; set; }
        public required string ImagePublicId { get; set; }
        public required string ImageType { get; set; }
        public required int RatingCount { get; set; }
        public required double AverageRating { get; set; }
        public required int SoldCount { get; set; }
    }
}
