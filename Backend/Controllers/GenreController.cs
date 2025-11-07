using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GenreController : ControllerBase
    {
        private IGenreService _genreService;

        public GenreController(IGenreService genreService)
        {
            _genreService = genreService;
        }

        [HttpGet]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<IEnumerable<Genre>>> GetGenres()
        {
            try
            {
                var genres = await _genreService.GetAllGenresAsync();
                return Ok(genres);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<Genre>>> GetActiveGenres()
        {
            try
            {
                var activeGenres = await _genreService.GetActiveGenresAsync();
                return Ok(activeGenres);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<Genre>> GetGenre(int id)
        {
            try
            {
                var genre = await _genreService.GetGenreByIdAsync(id);

                if (genre == null)
                    return NotFound();

                return Ok(genre);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<Genre>> CreateGenre(GenreCreateDTO genreDto)
        {
            try
            {
                var createdGenre = await _genreService.CreateGenreAsync(genreDto);
                return CreatedAtAction(nameof(GetGenre), new { id = createdGenre.GenreId }, createdGenre);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> UpdateGenre(int id, GenreUpdateDTO genreDto)
        {
            try
            {
                var updatedGenre = await _genreService.UpdateGenreAsync(id, genreDto);

                if (updatedGenre == null)
                    return NotFound();

                return Ok(updatedGenre);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/delete")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> SoftDeleteGenre(int id)
        {
            try
            {
                var result = await _genreService.SoftDeleteGenreAsync(id);

                if (!result)
                    return NotFound();

                return Ok(new { message = "Genre successfully deleted (soft delete)" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}