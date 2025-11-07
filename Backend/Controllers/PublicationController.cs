using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PublicationController : ControllerBase
    {
        private IPublicationService _publicationService;

        public PublicationController(IPublicationService publicationService)
        {
            _publicationService = publicationService;
        }

        [HttpGet]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<IEnumerable<Publication>>> GetPublications()
        {
            try
            {
                var publications = await _publicationService.GetAllPublicationsAsync();
                return Ok(publications);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<Publication>>> GetActivePublications()
        {
            try
            {
                var activePublications = await _publicationService.GetActivePublicationsAsync();
                return Ok(activePublications);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<Publication>> GetPublication(int id)
        {
            try
            {
                var publication = await _publicationService.GetPublicationByIdAsync(id);

                if (publication == null)
                    return NotFound();

                return Ok(publication);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult<Publication>> CreatePublication(PublicationCreateDTO publicationDto)
        {
            try
            {
                var createdPublication = await _publicationService.CreatePublicationAsync(publicationDto);
                return CreatedAtAction(nameof(GetPublication), new { id = createdPublication.PublicationId }, createdPublication);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> UpdatePublication(int id, PublicationUpdateDTO publicationDto)
        {
            try
            {
                var updatedPublication = await _publicationService.UpdatePublicationAsync(id, publicationDto);

                if (updatedPublication == null)
                    return NotFound();

                return Ok(updatedPublication);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}/delete")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> SoftDeletePublication(int id)
        {
            try
            {
                var result = await _publicationService.SoftDeletePublicationAsync(id);

                if (!result)
                    return NotFound();

                return Ok(new { message = "Publication successfully deleted (soft delete)" });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}