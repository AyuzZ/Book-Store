using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthorController : ControllerBase
    {
        private IAuthorService _authorService;

        public AuthorController(IAuthorService authorService)
        {
            _authorService = authorService;
        }

        [Authorize(Roles = "SuperAdmin,Admin")]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Author>>> GetAuthors()
        {
            try
            {
                var authors = await _authorService.GetAllAuthorsAsync();
                return Ok(authors);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<Author>>> GetActiveAuthors()
        {
            try
            {
                var activeAuthors = await _authorService.GetActiveAuthorsAsync();
                return Ok(activeAuthors);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "SuperAdmin,Admin")]
        [HttpGet("{id}")]
        public async Task<ActionResult<Author>> GetAuthor(int id)
        {
            try
            {
                var author = await _authorService.GetAuthorByIdAsync(id);

                if (author == null)
                    return NotFound();

                return Ok(author);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "SuperAdmin,Admin")]
        [HttpPost]
        public async Task<ActionResult<Author>> CreateAuthor(AuthorCreateDTO authorDto)
        {
            try
            {
                var createdAuthor = await _authorService.CreateAuthorAsync(authorDto);
                return CreatedAtAction(nameof(GetAuthor), new { id = createdAuthor.AuthorId }, createdAuthor);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "SuperAdmin,Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAuthor(int id, AuthorUpdateDTO authorDto)
        {
            try
            {
                var updatedAuthor = await _authorService.UpdateAuthorAsync(id, authorDto);

                if (updatedAuthor == null)
                    return NotFound();

                return Ok(updatedAuthor);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize(Roles = "SuperAdmin,Admin")]
        [HttpPut("{id}/delete")]
        public async Task<IActionResult> SoftDeleteAuthor(int id)
        {
            try
            {
                var result = await _authorService.SoftDeleteAuthorAsync(id);

                if (!result)
                    return NotFound();

                return Ok(new { message = "Author successfully deleted (soft delete)" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}