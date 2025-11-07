namespace BookStore.DTOs
{
    public class PublicationResponseDTO
    {
        public int PublicationId { get; set; }
        public required string Name { get; set; }
        public bool IsDeleted { get; set; }

    }
}
