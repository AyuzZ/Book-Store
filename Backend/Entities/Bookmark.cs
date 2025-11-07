namespace BookStore.Entities
{
    public class Bookmark
    {
        public int BookmarkId { get; set; }
        public required long UserId { get; set; }
        public required User User { get; set; }
        public required int BookId { get; set; }
        public required Book Book { get; set; }  
    }
}
