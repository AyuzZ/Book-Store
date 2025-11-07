using BookStore.Entities;
using Microsoft.EntityFrameworkCore;
using BookStore;

namespace BookStore.Repositories
{
    public class BookmarkRepository : IBookmarkRepository
    {
        private readonly ApplicationDBContext _context;

        public BookmarkRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<List<Bookmark>> GetBookmarksByUser(int userId)
        {
            return await _context.Bookmarks
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)      
                .Where(b => b.UserId == userId)
                
                .ToListAsync();
        }

        public async Task AddBookmark(Bookmark bookmark)
        {
            _context.Bookmarks.Add(bookmark);
            await _context.SaveChangesAsync();
        }

        public async Task<Bookmark?> GetBookmarkById(int bookmarkId)
        {
            return await _context.Bookmarks
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                
                .FirstOrDefaultAsync(b => b.BookmarkId == bookmarkId);
        }

        public async Task<Bookmark?> IsBookmarked(int userId, int bookId)
        {
            return await _context.Bookmarks       
                .FirstOrDefaultAsync(b => (b.BookId == bookId) && (b.UserId == userId));
        }




        public async Task RemoveItemFromBookmark(Bookmark bookmark)
        {
            _context.Bookmarks.Remove(bookmark);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> RemoveAllBookmarks(List<Bookmark> bookmarks)
        {
            _context.Bookmarks.RemoveRange(bookmarks);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
