using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BookStore.Services
{
    public class BookmarkService : IBookmarkService
    {
        private readonly IBookmarkRepository _bookmarkRepository;
        private readonly IBookService _bookService;
        private UserManager<User> _userManager;

        public BookmarkService(IBookmarkRepository bookmarkRepository, IBookService bookService, UserManager<User> userManager)
        {
            _bookmarkRepository = bookmarkRepository;
            _bookService = bookService;
            _userManager = userManager;
        }

        private BookMarkResponseDTO ConvertToBookmarkResponseDTO(Bookmark bookmark)
        {

            return new BookMarkResponseDTO
            {
                BookId = bookmark.BookId,
                UserId = bookmark.UserId,
                Book = _bookService.ConvertToBookResponseDTO(bookmark.Book),
                BookmarkId = bookmark.BookmarkId
                
            };
        }

        public async Task<bool> AddtoBookmark(BookmarkDTO bookmarkDTO)
        {
            if (bookmarkDTO.UserId <= 0)
                throw new ArgumentException("User Id cannot be zero or negative");

            if (bookmarkDTO.BookId <= 0)
                throw new ArgumentException("Book Id cannot be zero or negative");

            var userExists = await _userManager.FindByIdAsync(bookmarkDTO.UserId.ToString());
            if (userExists == null)
                throw new InvalidOperationException("User not found with given id");

            var book = await _bookService.GetBookEntityById(bookmarkDTO.BookId);
            if (book == null)
                throw new InvalidOperationException("Book not found");


            var existingBookRecord = await IsBookmarkedAsync(bookmarkDTO.UserId, bookmarkDTO.BookId);
            if (existingBookRecord)
            {
                throw new Exception("Book is already in bookmark.");

            }
            else
            {
                var bookmark = new Bookmark
                {
                    BookId = bookmarkDTO.BookId,
                    Book = book,
                    
                    
                    UserId = bookmarkDTO.UserId,
                    User = userExists,
                };

                await _bookmarkRepository.AddBookmark(bookmark);
                return true;
            }
        }

        public async Task<bool> IsBookmarkedAsync(int userId, int bookId)
        {
            if (userId <= 0 || bookId <= 0)
                throw new ArgumentException("Invalid user or book id");

            var isBookmarked = await _bookmarkRepository.IsBookmarked(userId, bookId);

            if (isBookmarked == null)
                return false;

            return true;
        }




        public async Task<BookmarksResponseDTO?> GetAllBookmarks(int UserId)
        {
            if (UserId <= 0)
                throw new Exception("User Id cannot be zero or negative");

            var bookmarks = await _bookmarkRepository.GetBookmarksByUser(UserId);
            if (bookmarks == null || !bookmarks.Any())
                throw new Exception("No  items found for this user.");

            //converting items to their dtos
            var bookmarkresponse = bookmarks
                .Select(item => ConvertToBookmarkResponseDTO(item))
                .ToList();
            if (bookmarkresponse == null)
                throw new Exception("item dto conversion failed.");

            var bookmarksresponsedto = new BookmarksResponseDTO
            {
                Bookmarks = bookmarkresponse
            };
            return bookmarksresponsedto;
        }

        public async Task<BookMarkResponseDTO> GetBookmarkbyid(int bookmarkid)
        {
            if (bookmarkid <= 0)
            {
                throw new Exception("Bookmark Id cannot be zero or negative");
            }

            var bookmark = await _bookmarkRepository.GetBookmarkById(bookmarkid);
            if (bookmark == null)
            {
                throw new Exception("No item found for this user.");
            }

            return ConvertToBookmarkResponseDTO(bookmark);
        }

        public async Task<bool> RemoveBookmark(int bookmarkid)
        {
            var bookmark = await _bookmarkRepository.GetBookmarkById(bookmarkid);
            if (bookmark == null)
            {
                throw new Exception("Item not found");
            }
            await _bookmarkRepository.RemoveItemFromBookmark(bookmark);
            return true;
        }

        public async Task<bool> RemoveAllBookmarks(int userid)
        {
            var bookmarks = await _bookmarkRepository.GetBookmarksByUser(userid);
            if (bookmarks.Count == 0)
            {
                return false;
            }
            return await _bookmarkRepository.RemoveAllBookmarks(bookmarks);
        }
    }
}
