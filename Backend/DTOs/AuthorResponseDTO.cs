namespace BookStore.DTOs
{
    public class AuthorResponseDTO
    {
        public int AuthorId { get; set; }
        public required string Name { get; set; }
        public bool IsDeleted { get; set; }
    }
}