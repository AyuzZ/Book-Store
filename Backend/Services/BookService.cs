using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class BookService : IBookService
    {
        private readonly IBookRepository _bookRepository;
        private readonly IGenreService _genreService;
        private readonly IPublicationService _publicationService;
        private readonly IAuthorService _authorService;
        private readonly ICloudinaryService _cloudinaryService;
        private readonly IBannerService _bannerService;

        public BookService(IBookRepository bookRepository,
            IGenreService genreService,
            IPublicationService publicationService,
            IAuthorService authorService,
            ICloudinaryService cloudinaryService,
            IBannerService bannerService)

        {
            _bookRepository = bookRepository;
            _genreService = genreService;
            _publicationService = publicationService;
            _authorService = authorService;
            _cloudinaryService = cloudinaryService;
            _bannerService = bannerService;
        }

        //create book
        public async Task AddBook(BookCreateDTO bookDto, IFormFile file)
        {
            //parsing validation
            if (bookDto.ContainsNewAuthor && (bookDto.NewAuthors == null || !bookDto.NewAuthors.Any()) && (!bookDto.ExistingAuthorIds?.Any() ?? true))
            {
                throw new Exception("Authors are required but none were provided or could be parsed");
            }
            if (bookDto.ContainsNewGenre && (bookDto.NewGenres == null || !bookDto.NewGenres.Any()) &&
                (!bookDto.ExistingGenreIds?.Any() ?? true))
            {
                throw new Exception("Genres are required but none were provided or could be parsed");
            }

            //input validation
            if (bookDto == null)
                throw new ArgumentNullException(nameof(bookDto), "Book cannot be null");
            if (string.IsNullOrWhiteSpace(bookDto.Title))
                throw new ArgumentException("Book title is required", nameof(bookDto));
            if (string.IsNullOrWhiteSpace(bookDto.ISBN))
                throw new ArgumentException("Book ISBN is required", nameof(bookDto));
            if (bookDto.Price <= 0)
                throw new ArgumentException("Book price must be greater than zero", nameof(bookDto));
            if (bookDto.StockQuantity < 0)
                throw new ArgumentException("Book stock quantity cannot be negative", nameof(bookDto));
            if (!bookDto.HasArrived && (bookDto.ArrivalDate == null))
                throw new ArgumentException("Book arrival date is required for upcoming books.", nameof(bookDto));

            //isbn should be unique
            var existingBook = await _bookRepository.GetBookByIsbn(bookDto.ISBN);
            if (existingBook != null)
                throw new InvalidOperationException($"A book with ISBN {bookDto.ISBN} already exists");

            //Publication: if its new create it. if existing get it
            Publication? publication = null;
            int publicationId = 0;
            if (bookDto.ContainsNewPublication && bookDto.NewPublication != null) //new publication
            {
                publication = await _publicationService.CreatePublicationAsync(bookDto.NewPublication);
                publicationId = publication.PublicationId;
            }
            else if (bookDto.ExistingPublicationId.HasValue && bookDto.ExistingPublicationId.Value > 0) // existing publication
            {
                publication = await GetValidatedPublication(bookDto.ExistingPublicationId.Value);
                publicationId = publication.PublicationId;
            }
            else
            {
                throw new ArgumentException("Either a valid existing publication ID or a new publication must be provided");
            }

            //Authors: if its new create them. if existing get them - can also have both new and existing
            var authors = new List<Author>();
            if (bookDto.ExistingAuthorIds.Any(id => id > 0)) //existing authors
            {
                var validAuthorIds = bookDto.ExistingAuthorIds.Where(id => id > 0).ToList();
                if (validAuthorIds.Any())
                {
                    var existingAuthors = await GetValidatedAuthors(validAuthorIds);
                    authors.AddRange(existingAuthors);
                }
            }
            if (bookDto.ContainsNewAuthor && bookDto.NewAuthors.Any()) //new authors
            {
                foreach (var authorDto in bookDto.NewAuthors)
                {
                    var newAuthor = await _authorService.CreateAuthorAsync(authorDto);
                    authors.Add(newAuthor);
                }
            }
            if (!authors.Any())
            {
                throw new ArgumentException("At least one valid author must be provided");
            }

            //Genres: if its new create them. if existing get them - can also have both new and existing
            var genres = new List<Genre>();
            if (bookDto.ExistingGenreIds.Any(id => id > 0)) //existing genres
            {
                var validGenreIds = bookDto.ExistingGenreIds.Where(id => id > 0).ToList();
                if (validGenreIds.Any())
                {
                    var existingGenres = await GetValidatedGenres(validGenreIds);
                    genres.AddRange(existingGenres);
                }
            }
            if (bookDto.ContainsNewGenre && bookDto.NewGenres.Any()) // new genres
            {
                foreach (var genreDto in bookDto.NewGenres)
                {
                    var newGenre = await _genreService.CreateGenreAsync(genreDto);
                    genres.Add(newGenre);
                }
            }
            if (!genres.Any())
            {
                throw new ArgumentException("At least one valid genre must be provided");
            }

            var newBook = new Book
            {
                Title = bookDto.Title,
                ISBN = bookDto.ISBN,
                Description = bookDto.Description,
                Price = bookDto.Price,
                Language = bookDto.Language,
                Format = bookDto.Format,
                StockQuantity = bookDto.StockQuantity,
                Availability = bookDto.Availability,
                PublishedDate = bookDto.PublishedDate.ToUniversalTime(),
                AddedDate = bookDto.HasArrived ? DateTime.UtcNow : bookDto.ArrivalDate.Value.ToUniversalTime(), //wont be null, its already checked
                AwardWinner = bookDto.AwardWinner ?? false,
                PublicationId = publicationId,
                Publication = publication, //wont be null, its already checked
                Authors = authors,
                Genres = genres
            };

            //coudinary image upload
            if (file != null && file.Length > 0)
            {
                var uploadResult = await _cloudinaryService.UploadImageAsync(file);

                // Save the Cloudinary image details to the book entity
                newBook.ImageUrl = uploadResult.SecureUrl;
                newBook.ImagePublicId = uploadResult.PublicId;
                newBook.ImageType = uploadResult.Format;
            }

            await _bookRepository.AddBook(newBook);

            var addedBook = await _bookRepository.GetBookById(newBook.BookId);
            if (addedBook != null)
            {
                await _bannerService.CreateNewReleaseBannerAsync(addedBook);
            }
        }

        //get all, get by id, and get paginated response
        public async Task<IEnumerable<BookResponseDTO>> GetAllBooks()
        {
            var books = await _bookRepository.GetAllBooks();
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<BookResponseDTO?> GetBookById(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Book ID must be greater than zero", nameof(id));

            var book = await _bookRepository.GetBookById(id);
            return book is null ? null : ConvertToBookResponseDTO(book);
        }

        public async Task<PaginationDTO<BookResponseDTO?>> GetPaginatedBooks(BookQueryParametersDTO param)
        {
            if (param == null)
                throw new ArgumentNullException(nameof(param), "Query parameters cannot be null");

            var paginatedBooks = await _bookRepository.GetPaginatedBooks(param);
            //converting the book entities to their response dtos
            var bookDtos = paginatedBooks.Data.Select(ConvertToBookResponseDTO).ToList();

            return new PaginationDTO<BookResponseDTO?>
            {
                Total = paginatedBooks.Total,
                PageSize = paginatedBooks.PageSize,
                PageNumber = paginatedBooks.PageNumber,
                Data = bookDtos
            };
        }

        //update book
        public async Task UpdateBook(int bookId, BookCreateDTO bookDto, IFormFile? file)
        {
            //parsing validation
            if (bookDto.ContainsNewAuthor && (bookDto.NewAuthors == null || !bookDto.NewAuthors.Any()) && (!bookDto.ExistingAuthorIds?.Any() ?? true))
            {
                throw new Exception("Authors are required but none were provided or could be parsed");
            }
            if (bookDto.ContainsNewGenre && (bookDto.NewGenres == null || !bookDto.NewGenres.Any()) &&
                (!bookDto.ExistingGenreIds?.Any() ?? true))
            {
                throw new Exception("Genres are required but none were provided or could be parsed");
            }

            //input validation
            if (bookDto == null)
                throw new ArgumentNullException(nameof(bookDto), "Book cannot be null");
            if (bookId <= 0)
                throw new ArgumentException("Invalid book ID", nameof(bookId));
            if (string.IsNullOrWhiteSpace(bookDto.Title))
                throw new ArgumentException("Book title is required", nameof(bookDto));
            if (string.IsNullOrWhiteSpace(bookDto.ISBN))
                throw new ArgumentException("Book ISBN is required", nameof(bookDto));
            if (bookDto.Price <= 0)
                throw new ArgumentException("Book price must be greater than zero", nameof(bookDto));
            if (bookDto.StockQuantity < 0)
                throw new ArgumentException("Book stock quantity cannot be negative", nameof(bookDto));
            if (!bookDto.HasArrived && (bookDto.ArrivalDate == null))
                throw new ArgumentException("Book arrival date is required for upcoming books.", nameof(bookDto));

            //check if the book exists
            var existingBook = await _bookRepository.GetBookById(bookId);
            if (existingBook == null)
                throw new KeyNotFoundException($"Book with id {bookId} not found");

            //check for ISBN conflict
            if (existingBook.ISBN != bookDto.ISBN)
            {
                var bookWithSameIsbn = await _bookRepository.GetBookByIsbn(bookDto.ISBN);
                if (bookWithSameIsbn != null && bookWithSameIsbn.BookId != bookId)
                    throw new InvalidOperationException($"Another book with ISBN {bookDto.ISBN} already exists");
            }

            //validate publication
            Publication? publication = null;
            int publicationId = 0;
            if (bookDto.ContainsNewPublication && bookDto.NewPublication != null)
            {
                publication = await _publicationService.CreatePublicationAsync(bookDto.NewPublication);
                publicationId = publication.PublicationId;
            }
            else if (bookDto.ExistingPublicationId.HasValue && bookDto.ExistingPublicationId.Value > 0)
            {
                publication = await GetValidatedPublication(bookDto.ExistingPublicationId.Value);
                publicationId = publication.PublicationId;
            }
            else
            {
                throw new ArgumentException("Either a valid existing publication ID or a new publication must be provided");
            }

            //validate authors
            var authors = new List<Author>();
            if (bookDto.ExistingAuthorIds.Any(id => id > 0))
            {
                var validAuthorIds = bookDto.ExistingAuthorIds.Where(id => id > 0).ToList();
                if (validAuthorIds.Any())
                {
                    var existingAuthors = await GetValidatedAuthors(validAuthorIds);
                    authors.AddRange(existingAuthors);
                }
            }
            if (bookDto.ContainsNewAuthor && bookDto.NewAuthors.Any())
            {
                foreach (var authorDto in bookDto.NewAuthors)
                {
                    var newAuthor = await _authorService.CreateAuthorAsync(authorDto);
                    authors.Add(newAuthor);
                }
            }
            if (!authors.Any())
            {
                throw new ArgumentException("At least one valid author must be provided");
            }

            //validate genres
            var genres = new List<Genre>();
            if (bookDto.ExistingGenreIds.Any(id => id > 0))
            {
                var validGenreIds = bookDto.ExistingGenreIds.Where(id => id > 0).ToList();
                if (validGenreIds.Any())
                {
                    var existingGenres = await GetValidatedGenres(validGenreIds);
                    genres.AddRange(existingGenres);
                }
            }
            if (bookDto.ContainsNewGenre && bookDto.NewGenres.Any())
            {
                foreach (var genreDto in bookDto.NewGenres)
                {
                    var newGenre = await _genreService.CreateGenreAsync(genreDto);
                    genres.Add(newGenre);
                }
            }
            if (!genres.Any())
            {
                throw new ArgumentException("At least one valid genre must be provided");
            }

            // update fields
            existingBook.Title = bookDto.Title;
            existingBook.ISBN = bookDto.ISBN;
            existingBook.Description = bookDto.Description;
            existingBook.Price = bookDto.Price;
            existingBook.Language = bookDto.Language;
            existingBook.Format = bookDto.Format;
            existingBook.StockQuantity = bookDto.StockQuantity;
            existingBook.Availability = bookDto.Availability;
            existingBook.AwardWinner = bookDto.AwardWinner ?? false;
            existingBook.PublishedDate = bookDto.PublishedDate.ToUniversalTime();
            existingBook.AddedDate = bookDto.HasArrived ? DateTime.UtcNow : bookDto.ArrivalDate.Value.ToUniversalTime();

            if (publication != null)
            {
                existingBook.PublicationId = publicationId;
                existingBook.Publication = publication;
            }

            existingBook.Authors = authors;
            existingBook.Genres = genres;

            // image handling
            if (file != null && file.Length > 0)
            {
                if (!string.IsNullOrEmpty(existingBook.ImagePublicId))
                {
                    await _cloudinaryService.DeleteImageAsync(existingBook.ImagePublicId);
                }

                var uploadResult = await _cloudinaryService.UploadImageAsync(file);

                existingBook.ImageUrl = uploadResult.SecureUrl;
                existingBook.ImagePublicId = uploadResult.PublicId;
                existingBook.ImageType = uploadResult.ResourceType;
            }

            await _bookRepository.UpdateBook(existingBook);
        }

        public async Task UpdateBookQuantityAsync(Book book)
        {
            await _bookRepository.UpdateBook(book);
        }

        public async Task UpdateBookRatingAsync(Book book)
        {
            await _bookRepository.UpdateBook(book);
        }

        //soft delete - so it can still be viewed in past orders
        //setting stock quantity to 0 and isDeleted to true
        public async Task DeleteBook(int bookId)
        {
            if (bookId <= 0)
                throw new ArgumentException("Invalid book ID", nameof(bookId));

            var existingBook = await _bookRepository.GetBookById(bookId);
            if (existingBook == null)
                throw new KeyNotFoundException($"Book with id {bookId} not found");

            existingBook.StockQuantity = 0;
            existingBook.IsDeleted = true;

            await _bookRepository.UpdateBook(existingBook);
        }

        //previous getter methods (separated filters, search and sort)
        public async Task<Book?> GetBookEntityById(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Book ID must be greater than zero", nameof(id));

            var book = await _bookRepository.GetBookById(id);
            if (book == null)
                throw new KeyNotFoundException($"Book with id {id} not found");
            return book;
        }

        public async Task<BookResponseDTO?> GetBookByIsbn(string isbn)
        {
            if (string.IsNullOrWhiteSpace(isbn))
                throw new ArgumentException("ISBN cannot be null or empty", nameof(isbn));

            var book = await _bookRepository.GetBookByIsbn(isbn);
            return book is null ? null : ConvertToBookResponseDTO(book);
        }

        public async Task<BookResponseDTO?> GetBookByTitle(string title)
        {
            if (string.IsNullOrWhiteSpace(title))
                throw new ArgumentException("Title cannot be null or empty", nameof(title));

            var book = await _bookRepository.GetBookByTitle(title);
            return book is null ? null : ConvertToBookResponseDTO(book);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByDescription(string keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                throw new ArgumentException("Keyword cannot be null or empty", nameof(keyword));

            var books = await _bookRepository.GetBooksByDescription(keyword);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByAuthorId(int authorId)
        {
            if (authorId <= 0)
                throw new ArgumentException("Author ID must be greater than zero", nameof(authorId));

            var books = await _bookRepository.GetBooksByAuthorId(authorId);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByGenreId(int genreId)
        {
            if (genreId <= 0)
                throw new ArgumentException("Genre ID must be greater than zero", nameof(genreId));

            var books = await _bookRepository.GetBooksByGenreId(genreId);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByPublicationId(int publicationId)
        {
            if (publicationId <= 0)
                throw new ArgumentException("Publication ID must be greater than zero", nameof(publicationId));

            var books = await _bookRepository.GetBooksByPublicationId(publicationId);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByAvailability(string availability)
        {
            if (string.IsNullOrWhiteSpace(availability))
                throw new ArgumentException("Availability cannot be null or empty", nameof(availability));

            var books = await _bookRepository.GetBooksByAvailability(availability);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByLanguage(string language)
        {
            if (string.IsNullOrWhiteSpace(language))
                throw new ArgumentException("Language cannot be null or empty", nameof(language));

            var books = await _bookRepository.GetBooksByLanguage(language);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByFormat(string format)
        {
            if (string.IsNullOrWhiteSpace(format))
                throw new ArgumentException("Format cannot be null or empty", nameof(format));

            var books = await _bookRepository.GetBooksByFormat(format);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksByPriceRange(double minPrice, double maxPrice)
        {
            if (minPrice < 0)
                throw new ArgumentException("Minimum price cannot be negative", nameof(minPrice));

            if (maxPrice < minPrice)
                throw new ArgumentException("Maximum price cannot be less than minimum price", nameof(maxPrice));

            var books = await _bookRepository.GetBooksByPriceRange(minPrice, maxPrice);
            return books.Select(ConvertToBookResponseDTO);
        }

        public async Task<IEnumerable<BookResponseDTO>> GetBooksSorted(string sortBy, bool ascending = true)
        {
            var books = await _bookRepository.GetAllBooks();

            var sortedBooks = sortBy.ToLower() switch
            {
                "title" => ascending ? books.OrderBy(b => b.Title) : books.OrderByDescending(b => b.Title),
                "publicationdate" => ascending ? books.OrderBy(b => b.PublishedDate) : books.OrderByDescending(b => b.PublishedDate),
                "price" => ascending ? books.OrderBy(b => b.Price) : books.OrderByDescending(b => b.Price),
                _ => books
            };

            return sortedBooks.Select(ConvertToBookResponseDTO);
        }

        //helper method to convert book entity to response dto, also used in review service
        public BookResponseDTO ConvertToBookResponseDTO(Book book)
        {
            return new BookResponseDTO
            {
                BookId = book.BookId,
                Title = book.Title,
                ISBN = book.ISBN,
                Description = book.Description,
                Price = book.Price,
                Language = book.Language,
                Format = book.Format,
                StockQuantity = book.StockQuantity,
                Availability = book.Availability,
                PublishedDate = book.PublishedDate,
                AddedDate = book.AddedDate,
                Publication = new PublicationResponseDTO
                {
                    PublicationId = book.Publication.PublicationId,
                    Name = book.Publication.Name
                },
                Authors = book.Authors.Select(a => new AuthorResponseDTO
                {
                    AuthorId = a.AuthorId,
                    Name = a.Name
                }).ToList(),
                Genres = book.Genres.Select(g => new GenreResponseDTO
                {
                    GenreId = g.GenreId,
                    Name = g.Name,
                    Description = g.Description
                }).ToList(),
                ImageUrl = book.ImageUrl,
                ImagePublicId = book.ImagePublicId,
                ImageType = book.ImageType,
                RatingCount = book.RatingCount,
                AverageRating = book.AverageRating,
                SoldCount = book.SoldCount
            };
        }

        //validate and get publication, author and genre
        private async Task<Publication> GetValidatedPublication(int publicationId)
        {
            var publication = await _publicationService.GetPublicationEntityByIdAsync(publicationId);
            if (publication == null)
                throw new InvalidOperationException($"Publication with ID {publicationId} not found");
            if (publication.IsDeleted)
                throw new InvalidOperationException($"Publication with ID {publicationId} is deleted");
            return publication;
        }

        private async Task<List<Author>> GetValidatedAuthors(List<int> authorIds)
        {
            var authors = new List<Author>();

            foreach (var authorId in authorIds)
            {
                var author = await _authorService.GetAuthorEntityByIdAsync(authorId);
                if (author == null)
                    throw new InvalidOperationException($"Author with ID {authorId} not found");
                if (author.IsDeleted)
                    throw new InvalidOperationException($"Author with ID {authorId} is deleted");
                authors.Add(author);
            }

            return authors;
        }

        private async Task<List<Genre>> GetValidatedGenres(List<int> genreIds)
        {
            var genres = new List<Genre>();

            foreach (var genreId in genreIds)
            {
                var genre = await _genreService.GetGenreEntityByIdAsync(genreId);
                if (genre == null)
                    throw new InvalidOperationException($"Genre with ID {genreId} not found");
                if (genre.IsDeleted)
                    throw new InvalidOperationException($"Genre with ID {genreId} is deleted");

                genres.Add(genre);
            }

            return genres;
        }
    }
}
