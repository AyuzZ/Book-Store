using BookStore.DTOs;

namespace BookStore.Services
{
    public interface IBookmarkService
    {
        Task<bool> AddtoBookmark(BookmarkDTO bookmarkDTO);
        Task<bool> IsBookmarkedAsync(int userId, int bookId);
        Task<BookmarksResponseDTO?> GetAllBookmarks(int UserId);
        Task<BookMarkResponseDTO> GetBookmarkbyid(int bookmarkid);
        Task<bool> RemoveBookmark(int bookmarkid);
        Task<bool> RemoveAllBookmarks(int userid);

    }
}
