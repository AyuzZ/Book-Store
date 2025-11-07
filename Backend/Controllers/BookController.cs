using BookStore.DTOs;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace BookStore.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookController : Controller
{
    private IBookService _bookService;

    public BookController(IBookService bookService)
    {
        _bookService = bookService;
    }

    //create
    [HttpPost]
    [Consumes("multipart/form-data")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> CreateBook([FromForm] BookCreateDTO book, IFormFile image)
    {
        try
        {
            if (book == null)
            {
                return BadRequest("Invalid book data");
            }

            // Parse newAuthors from form data - handling multiple entries
            if (book.ContainsNewAuthor && Request.Form.ContainsKey("NewAuthors"))
            {
                book.NewAuthors = new List<AuthorCreateDTO>();

                // Get all values for the "newAuthors" field
                var authorValues = Request.Form["NewAuthors"];

                foreach (var authorJson in authorValues)
                {
                    if (!string.IsNullOrWhiteSpace(authorJson))
                    {
                        var author = JsonSerializer.Deserialize<AuthorCreateDTO>(authorJson,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                        if (author != null)
                        {
                            book.NewAuthors.Add(author);
                        }
                    }
                }
            }

            // Parse newGenres from form data - handling multiple entries
            if (book.ContainsNewGenre && Request.Form.ContainsKey("NewGenres"))
            {
                book.NewGenres = new List<GenreCreateDTO>();

                // Get all values for the "newGenres" field
                var genreValues = Request.Form["NewGenres"];

                foreach (var genreJson in genreValues)
                {
                    if (!string.IsNullOrWhiteSpace(genreJson))
                    {
                        var genre = JsonSerializer.Deserialize<GenreCreateDTO>(genreJson,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                        if (genre != null)
                        {
                            book.NewGenres.Add(genre);
                        }
                    }
                }
            }

            await _bookService.AddBook(book, image);
            return Created("Book Created.", 201);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    //get paginated response
    [HttpGet]
    public async Task<IActionResult> GetPaginatedBooks([FromQuery] BookQueryParametersDTO param)
    {
        var books = await _bookService.GetPaginatedBooks(param);
        return Ok(books);
    }

    //get by id
    [HttpGet("id/{id}")]
    public async Task<IActionResult> GetBookById(int id)
    {
        var book = await _bookService.GetBookById(id);
        if (book == null)
            return NotFound();

        return Ok(book);
    }

    //update
    [HttpPut("{bookId}")]
    [Consumes("multipart/form-data")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> UpdateBook(int bookId, [FromForm] BookCreateDTO book, IFormFile? image)
    {
        try
        {
            if (book == null)
            {
                return BadRequest("Invalid book data.");
            }

            // Parse newAuthors from form data - handling multiple entries
            if (book.ContainsNewAuthor && Request.Form.ContainsKey("NewAuthors"))
            {
                book.NewAuthors = new List<AuthorCreateDTO>();

                var authorValues = Request.Form["NewAuthors"];

                foreach (var authorJson in authorValues)
                {
                    if (!string.IsNullOrWhiteSpace(authorJson))
                    {
                        var author = JsonSerializer.Deserialize<AuthorCreateDTO>(authorJson,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                        if (author != null)
                        {
                            book.NewAuthors.Add(author);
                        }
                    }
                }
            }

            // Parse newGenres from form data - handling multiple entries
            if (book.ContainsNewGenre && Request.Form.ContainsKey("NewGenres"))
            {
                book.NewGenres = new List<GenreCreateDTO>();

                var genreValues = Request.Form["NewGenres"];

                foreach (var genreJson in genreValues)
                {
                    if (!string.IsNullOrWhiteSpace(genreJson))
                    {
                        var genre = JsonSerializer.Deserialize<GenreCreateDTO>(genreJson,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                        if (genre != null)
                        {
                            book.NewGenres.Add(genre);
                        }
                    }
                }
            }

            await _bookService.UpdateBook(bookId, book, image);
            return Ok($"Book with ID {bookId} updated successfully.");
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    //delete
    [HttpDelete("id/{bookId}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> DeleteBook(int bookId)
    {
        try
        {
            await _bookService.DeleteBook(bookId);
            return Ok($"Book with ID {bookId} deleted (soft delete) successfully.");
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    //other get methods (before filtering and sorting were added to the paginated response)
    [HttpGet("isbn/{isbn}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBookByIsbn(string isbn)
    {
        var book = await _bookService.GetBookByIsbn(isbn);
        if (book == null)
            return NotFound();

        return Ok(book);
    }

    [HttpGet("title/{title}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBookByTitle(string title)
    {
        var book = await _bookService.GetBookByTitle(title);
        if (book == null)
            return NotFound();

        return Ok(book);
    }

    [HttpGet("all")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetAllBooks()
    {
        var books = await _bookService.GetAllBooks();
        return Ok(books);
    }

    [HttpGet("description/{keyword}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByDescription(string keyword)
    {
        var books = await _bookService.GetBooksByDescription(keyword);
        return Ok(books);
    }

    [HttpGet("author/{authorId}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByAuthorId(int authorId)
    {
        var books = await _bookService.GetBooksByAuthorId(authorId);
        return Ok(books);
    }

    [HttpGet("genre/{genreId}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByGenreId(int genreId)
    {
        var books = await _bookService.GetBooksByGenreId(genreId);
        return Ok(books);
    }

    [HttpGet("publication/{publicationId}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByPublicationId(int publicationId)
    {
        var books = await _bookService.GetBooksByPublicationId(publicationId);
        return Ok(books);
    }

    [HttpGet("availability/{availability}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByAvailability(string availability)
    {
        var books = await _bookService.GetBooksByAvailability(availability);
        return Ok(books);
    }

    [HttpGet("language/{language}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByLanguage(string language)
    {
        var books = await _bookService.GetBooksByLanguage(language);
        return Ok(books);
    }

    [HttpGet("format/{format}")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByFormat(string format)
    {
        var books = await _bookService.GetBooksByFormat(format);
        return Ok(books);
    }

    [HttpGet("price-range")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksByPriceRange(double minPrice, double maxPrice)
    {
        var books = await _bookService.GetBooksByPriceRange(minPrice, maxPrice);
        return Ok(books);
    }

    [HttpGet("sort")]
    [Authorize(Roles = "SuperAdmin,Admin")]
    public async Task<IActionResult> GetBooksSorted(string sortBy, bool ascending = true)
    {
        var books = await _bookService.GetBooksSorted(sortBy, ascending);
        return Ok(books);
    }
}