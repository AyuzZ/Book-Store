namespace BookStore.DTOs
{
    public class BookUpdateDTO
    {
        public required int BookId { get; set; }
        public required string Title { get; set; }
        public required string ISBN { get; set; }
        public required string Description { get; set; }
        public required double Price { get; set; }
        public required string Language { get; set; }
        public required string Format { get; set; }
        public required int StockQuantity { get; set; }
        public required string Availability { get; set; }
        public required DateTime PublishedDate { get; set; }
        public required int PublicationId { get; set; }
        public List<int> AuthorIds { get; set; } = [];
        public List<int> GenreIds { get; set; } = [];
    }
}
