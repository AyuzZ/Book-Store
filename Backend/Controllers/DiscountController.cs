using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DiscountController : ControllerBase
    {
        private IDiscountService _discountService;

        public DiscountController(IDiscountService discountService)
        {
            _discountService = discountService;
        }

        [HttpGet]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> GetAllDiscounts()
        {
            var discounts = await _discountService.GetAllDiscountsAsync();
            return Ok(discounts);
        }

        [HttpGet("active")]
        [Authorize(Roles = "User,SuperAdmin,Admin")]
        public async Task<IActionResult> GetActiveDiscounts()
        {
            var activeDiscounts = await _discountService.GetAllActiveDiscountsAsync();
            return Ok(activeDiscounts);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "User,SuperAdmin,Admin")]
        public async Task<IActionResult> GetDiscountById(int id)
        {
            var discount = await _discountService.GetDiscountByIdAsync(id);
            if (discount == null)
                return NotFound();

            return Ok(discount);
        }

        [HttpGet("book/{bookId}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> GetDiscountsHistoryByBookId(int bookId)
        {
            var discounts = await _discountService.GetDiscountsHistoryByBookIdAsync(bookId);
            return Ok(discounts);
        }

        [HttpPost]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> CreateDiscount([FromBody] DiscountCreateDTO discount)
        {
            try
            {
                await _discountService.CreateDiscountAsync(discount);
                return Created("Discount Created", 201);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> UpdateDiscount([FromBody] DiscountUpdateDTO discount)
        {
            try
            {
                await _discountService.UpdateDiscountAsync(discount);
                return Ok("Updated discount.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> DeleteDiscount(int id)
        {
            try
            {
                await _discountService.DeleteDiscountAsync(id);
                return Ok("Deleted discount.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}