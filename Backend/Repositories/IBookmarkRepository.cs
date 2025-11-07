using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IBookmarkRepository
    {
        Task<List<Bookmark>> GetBookmarksByUser(int userId);
        Task AddBookmark(Bookmark bookmark);
        Task<Bookmark?> IsBookmarked(int userId, int bookId);
        Task<Bookmark?> GetBookmarkById(int bookmarkId);
        Task RemoveItemFromBookmark(Bookmark bookmark);
        Task<bool> RemoveAllBookmarks(List<Bookmark> bookmarks);
        
    }
}
