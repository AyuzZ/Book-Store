using BookStore.DTOs;
using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class BookRepository : IBookRepository
    {
        private readonly ApplicationDBContext _context;

        public BookRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task AddBook(Book book)
        {
            await _context.Books.AddAsync(book);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Book>> GetAllBooks()
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .ToListAsync();
        }

        public async Task<Book?> GetBookEntityOnlyById(int id)
        {
            return await _context.Books
                .FirstOrDefaultAsync(b => b.BookId == id);
        }

        public async Task<Book?> GetBookById(int id)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .FirstOrDefaultAsync(b => b.BookId == id);
        }

        public async Task<Book?> GetBookByIsbn(string isbn)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .FirstOrDefaultAsync(b => b.ISBN == isbn);
        }

        public async Task<Book?> GetBookByTitle(string title)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .FirstOrDefaultAsync(b => b.Title == title);
        }

        public async Task<IEnumerable<Book>> GetBooksByDescription(string keyword)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Description.Contains(keyword))
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByAuthorId(int authorId)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Authors.Any(a => a.AuthorId == authorId))
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByGenreId(int genreId)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Genres.Any(g => g.GenreId == genreId))
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByPublicationId(int publicationId)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.PublicationId == publicationId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByAvailability(string availability)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Availability == availability)
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByLanguage(string language)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Language == language)
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByFormat(string format)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Format == format)
                .ToListAsync();
        }

        public async Task<IEnumerable<Book>> GetBooksByPriceRange(double minPrice, double maxPrice)
        {
            return await _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication)
                .Where(b => b.Price >= minPrice && b.Price <= maxPrice)
                .ToListAsync();
        }

        public async Task UpdateBook(Book book)
        {
            _context.Books.Update(book);
            await _context.SaveChangesAsync();
        }

        //filtering
        public async Task<PaginationDTO<Book>> GetPaginatedBooks(BookQueryParametersDTO param)
        {
            IQueryable<Book> query = _context.Books
                .Include(b => b.Authors)
                .Include(b => b.Genres)
                .Include(b => b.Publication);

            //applying the filters
            query = ApplyFiltering(query, param);
            //applying the sorting
            query = ApplySorting(query, param);

            //total books count
            var total = await query.CountAsync();

            //pagination
            var books = await query
                .Skip((param.PageNumber - 1) * param.PageSize)
                .Take(param.PageSize)
                .ToListAsync();

            //returning the paginated result
            return new PaginationDTO<Book>
            {
                Total = total,
                PageSize = param.PageSize,
                PageNumber = param.PageNumber,
                Data = books
            };
        }

        private IQueryable<Book> ApplyFiltering(IQueryable<Book> query, BookQueryParametersDTO parameters)
        {
            //searching through title, description or isbn
            if (!string.IsNullOrEmpty(parameters.SearchTerm))
            {
                var searchTerm = parameters.SearchTerm.ToLower();
                query = query.Where(b =>
                    b.Title.ToLower().Contains(searchTerm) ||
                    (b.Description != null && b.Description.ToLower().Contains(searchTerm)) ||
                    b.ISBN.ToLower().Contains(searchTerm)
                );
            }

            //filtering out deleted books
            query = query.Where(b => !b.IsDeleted);

            //filtering (authors, publication, genre, availability, language, format. price, rating)
            if (parameters.AuthorIds != null && parameters.AuthorIds.Count > 0)
            {
                query = query.Where(b => b.Authors.Any(a =>
                    parameters.AuthorIds.Contains(a.AuthorId.ToString())
                ));
            }
            if (parameters.GenreIds != null && parameters.GenreIds.Count > 0)
            {
                query = query.Where(b => b.Genres.Any(g =>
                    parameters.GenreIds.Contains(g.GenreId.ToString())
                ));
            }
            if (parameters.PublicationIds != null && parameters.PublicationIds.Count > 0)
            {
                query = query.Where(b => parameters.PublicationIds.Contains(b.PublicationId.ToString()));
            }
            if (!string.IsNullOrEmpty(parameters.Language))
            {
                query = query.Where(b => b.Language == parameters.Language);
            }
            if (!string.IsNullOrEmpty(parameters.Format))
            {
                query = query.Where(b => b.Format == parameters.Format);
            }
            if (!string.IsNullOrEmpty(parameters.Availability))
            {
                query = query.Where(b => b.Availability == parameters.Availability);
            }
            if (parameters.MinPrice.HasValue)
            {
                query = query.Where(b => b.Price >= parameters.MinPrice.Value);
            }
            if (parameters.MaxPrice.HasValue)
            {
                query = query.Where(b => b.Price <= parameters.MaxPrice.Value);
            }
            if (parameters.Rating.HasValue)
            {
                query = query.Where(b => b.AverageRating >= parameters.Rating.Value);
            }
            //tab related
            if (parameters.BestSellers.HasValue && parameters.BestSellers.Value)
            {
                query = query.Where(b => b.SoldCount > 0); //keeping this at 0 as not that many orders will be created during testing
            }
            if (parameters.AwardWinners.HasValue && parameters.AwardWinners.Value)
            {
                query = query.Where(b => b.AwardWinner);
            }
            if (parameters.NewReleases.HasValue && parameters.NewReleases.Value)
            {
                query = query.Where(b => b.PublishedDate > DateTime.UtcNow.AddMonths(-3));
            }
            if (parameters.NewArrivals.HasValue && parameters.NewArrivals.Value)
            {
                query = query.Where(b => b.AddedDate > DateTime.UtcNow.AddMonths(-3));
            }
            if (parameters.ComingSoon.HasValue && parameters.ComingSoon.Value)
            {
                query = query.Where(b => b.PublishedDate > DateTime.UtcNow);
            }

            return query;
        }

        private IQueryable<Book> ApplySorting(IQueryable<Book> query, BookQueryParametersDTO parameters)
        {
            //default is title and ascending
            var sortBy = parameters.SortBy?.ToLower();
            var sortAscending = parameters.SortAscending;

            switch (sortBy)
            {
                case "title":
                    query = sortAscending ?
                        query.OrderBy(b => b.Title) :
                        query.OrderByDescending(b => b.Title);
                    break;
                case "price":
                    query = sortAscending ?
                        query.OrderBy(b => b.Price) :
                        query.OrderByDescending(b => b.Price);
                    break;
                case "publicationdate":
                    query = sortAscending ?
                        query.OrderBy(b => b.PublishedDate) :
                        query.OrderByDescending(b => b.PublishedDate);
                    break;
                case "popularity":
                    query = sortAscending ?
                        query.OrderBy(b => b.SoldCount) :
                        query.OrderByDescending(b => b.SoldCount);
                    break;
                default:
                    query = sortAscending ?
                        query.OrderBy(b => b.Title) :
                        query.OrderByDescending(b => b.Title);
                    break;
            }

            return query;
        }
    }
}
