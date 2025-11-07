using BookStore.DTOs;
using BookStore.Entities;

namespace BookStore.Services
{
    public interface IBookService
    {
        Task<PaginationDTO<BookResponseDTO?>> GetPaginatedBooks(BookQueryParametersDTO param);
        Task<BookResponseDTO?> GetBookById(int id);
        Task<Book?> GetBookEntityById(int id);
        Task<BookResponseDTO?> GetBookByIsbn(string isbn);
        Task<BookResponseDTO?> GetBookByTitle(string title);
        Task<IEnumerable<BookResponseDTO>> GetAllBooks();
        Task<IEnumerable<BookResponseDTO>> GetBooksByDescription(string keyword);
        Task<IEnumerable<BookResponseDTO>> GetBooksByAuthorId(int authorId);
        Task<IEnumerable<BookResponseDTO>> GetBooksByGenreId(int genreId);
        Task<IEnumerable<BookResponseDTO>> GetBooksByPublicationId(int publicationId);
        Task<IEnumerable<BookResponseDTO>> GetBooksByAvailability(string availability);
        Task<IEnumerable<BookResponseDTO>> GetBooksByLanguage(string language);
        Task<IEnumerable<BookResponseDTO>> GetBooksByFormat(string format);
        Task<IEnumerable<BookResponseDTO>> GetBooksByPriceRange(double minPrice, double maxPrice);
        Task<IEnumerable<BookResponseDTO>> GetBooksSorted(string sortBy, bool ascending = true);
        Task AddBook(BookCreateDTO bookDto, IFormFile file);
        Task UpdateBook(int bookId, BookCreateDTO bookDto, IFormFile? file);
        Task UpdateBookQuantityAsync(Book book);
        Task UpdateBookRatingAsync(Book book);
        Task DeleteBook(int bookId);
        BookResponseDTO ConvertToBookResponseDTO(Book book);
    }
}
