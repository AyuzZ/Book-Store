using BookStore.DTOs;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace BookStore.Controllers

{
    [ApiController]
    [Route("api/[controller]")]

    public class CartItemController : Controller
    {
        private ICartService _cartService;

        public CartItemController(ICartService cartService)
        {
            _cartService = cartService;
        }


        [HttpPost("add-to-cart")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> AddToCart([FromBody] CartItemDto cartItemDto)
        {
            try
            {
                var result = await _cartService.AddToCartItem(cartItemDto);
                if (result)
                {
                    return Ok("Added to Cart Successfully");
                }
                else
                {
                    return NotFound("Addition to Cart Failed.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("get-users-cart/{userId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> GetUsersCart(int userId)
        {
            try
            {
                //var authUserId = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
                //if (authUserId != userId.ToString())
                //{
                //    return Forbid();
                //}
                //authUserId is null
                var result = await _cartService.GetAllCartItemsByUserId(userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet("get-cart-item-by-book-and-user")]
        [Authorize(Roles = "User,SuperAdmin,Admin")]
        public async Task<IActionResult> GetCartItemByBookIdAndUserId([FromQuery] int userId, [FromQuery] int bookId)
        {
            try
            {
                var result = await _cartService.GetCartItemByBookIdAndUserId(bookId, userId);

                if (result == null)
                    return NotFound("Cart item not found");

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("get-cart-item/{cartItemId}")]
        [Authorize(Roles = "User,SuperAdmin,Admin")]
        public async Task<IActionResult> GetCartItembyCartItemId(int cartItemId)
        {
            try
            {
                var result = await _cartService.GetCartItemByCartItemId(cartItemId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("update-cart-item/{cartItemId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> UpdateCartItem(int cartItemId, int quantity)
        {
            try
            {
                var result = await _cartService.UpdateCartItem(cartItemId, quantity);
                if (result)
                {
                    return Ok("Updated Sucessfully");
                }
                else
                {
                    return NotFound("Update failed.");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("remove-cart-item/{cartItemId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> RemoveCartItem(int cartItemId)
        {
            try
            {
                var result = await _cartService.RemoveCartItem(cartItemId);
                if (result)
                {
                    return Ok("Cart item removed successfully");
                }
                else
                {
                    return NotFound("Cart item not found");
                }

            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
        

        [HttpDelete("clear-users-cart/{userId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> RemoveAllCartItems(int userId)
        {
            try
            {
                var result = await _cartService.RemoveAllCartItemsByUserId(userId);
                if (result)
                {
                    return Ok("All cart items removed successfully");
                }
                else
                {
                    return NotFound("No cart items found for the user");
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

    }
}