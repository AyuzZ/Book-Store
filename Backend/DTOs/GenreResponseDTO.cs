namespace BookStore.DTOs
{
    public class GenreResponseDTO
    {
        public int GenreId { get; set; }
        public required string Name { get; set; }
        public required string Description { get; set; }
        public bool IsDeleted { get; set; }

    }
}
