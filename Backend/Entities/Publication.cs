namespace BookStore.Entities
{
    public class Publication
    {
        public int PublicationId { get; set; }
        public required string Name { get; set; }
        public ICollection<Book> Books { get; set; } = [];
        public bool IsDeleted { get; set; } = false;

    }
}
