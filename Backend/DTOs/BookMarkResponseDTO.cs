namespace BookStore.DTOs
{
    public class BookMarkResponseDTO
    {
        public long BookmarkId { get; set; }
        public int BookId { get; set; }
        public BookResponseDTO Book { get; set; }
        public long UserId { get; set; }
    }
}
