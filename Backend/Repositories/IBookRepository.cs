using BookStore.DTOs;
using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IBookRepository
    {
        Task AddBook(Book book);
        Task<IEnumerable<Book>> GetAllBooks();
        Task<Book?> GetBookById(int id);
        Task<Book?> GetBookEntityOnlyById(int id);
        Task<Book?> GetBookByIsbn(string isbn);
        Task<Book?> GetBookByTitle(string title);
        Task<IEnumerable<Book>> GetBooksByDescription(string keyword);
        Task<IEnumerable<Book>> GetBooksByAuthorId(int authorId);
        Task<IEnumerable<Book>> GetBooksByGenreId(int genreId);
        Task<IEnumerable<Book>> GetBooksByPublicationId(int publicationId);
        Task<IEnumerable<Book>> GetBooksByAvailability(string availability);
        Task<IEnumerable<Book>> GetBooksByLanguage(string language);
        Task<IEnumerable<Book>> GetBooksByFormat(string format);
        Task<IEnumerable<Book>> GetBooksByPriceRange(double minPrice, double maxPrice);
        Task UpdateBook(Book book);
        Task<PaginationDTO<Book>> GetPaginatedBooks(BookQueryParametersDTO param);
    }
}
