namespace BookStore.Entities
{
    public class Genre
    {
        public int GenreId { get; set; }
        public required string Name { get; set; }
        public required string Description { get; set; }
        public ICollection<Book> Books { get; set; } = [];
        public bool IsDeleted { get; set; } = false;

    }
}
