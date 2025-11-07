using Microsoft.AspNetCore.Mvc;
using BookStore.DTOs;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;

namespace BookStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookmarkController : ControllerBase
    {
        private readonly IBookmarkService _bookmarkService;

        public BookmarkController(IBookmarkService bookmarkService)
        {
            _bookmarkService = bookmarkService;
        }


        [HttpPost("add-to-bookmark")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> AddToBookmark([FromBody] BookmarkDTO bookmarkDTO)
        {
            try
            {
                var result = await _bookmarkService.AddtoBookmark(bookmarkDTO);
                if (result)
                {
                    return Ok("Added to Bookmark Successfully");
                }
                else
                {
                    return NotFound("Addition to Bookmark Failed.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("get-user-bookmarks/{userId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetUsersBookmark(int userId)
        {
            try
            {
                var result = await _bookmarkService.GetAllBookmarks(userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet("get-bookmark-by-book-and-user")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetBookmarkedbyUserandBook([FromQuery] int userId, [FromQuery] int bookId)
        {
            try
            {
                var result = await _bookmarkService.IsBookmarkedAsync(userId, bookId);

                if (result == null)
                    return NotFound("No books are bookmarked ");

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("get-bookmark/{bookmarkid}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetBookmarkbyid(int bookmarkid)
        {
            try
            {
                var result = await _bookmarkService.GetBookmarkbyid(bookmarkid);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("remove-bookmark/{bookmarkid}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> RemoveBookmark(int bookmarkid)
        {
            try
            {
                var result = await _bookmarkService.RemoveBookmark(bookmarkid);
                if (result)
                {
                    return Ok("Bookmark item removed successfully");
                }
                else
                {
                    return NotFound("Bookmark item not found");
                }

            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpDelete("clear-users-bookmarks/{userId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> RemoveAllBookmarks(int userId)
        {
            try
            {
                var result = await _bookmarkService.RemoveAllBookmarks(userId);
                if (result)
                {
                    return Ok("All bookmark items removed successfully");
                }
                else
                {
                    return NotFound("No bookmark items found for the user");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


    }
}