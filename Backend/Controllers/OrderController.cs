using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Enums;
using BookStore.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookStore.Controllers

{
    [ApiController]
    [Route("api/[controller]")]

    public class OrderController : Controller
    {
        private IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }


        [HttpPost("place-order")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderRequestDTO orderDto)
        {
            try
            {
                await _orderService.PlaceOrder(orderDto);
                return Ok("Order placed successfully. Check your email. Visit the library with the claim code and membership id.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("cancel-order/{orderId}")]
        [Authorize(Roles = "User")]
        public async Task<IActionResult> CancelOrder(int orderId, [FromQuery] int userId)
        {
            try
            {
                await _orderService.CancelOrderAsync(orderId, userId);
                return Ok("Order cancelled successfully.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("complete-order/claimCode/{claimCode}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<IActionResult> CompleteOrder(int claimCode, [FromQuery] int userId)
        {
            try
            {
                await _orderService.CompleteOrderAsync(userId, claimCode);
                return Ok("Order completed successfully.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("get-order/{orderId}")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult> GetOrderByIdAsync(int orderId, [FromQuery] int userId)
        {
            try
            {
                var order = await _orderService.GetOrderByIdAsync(orderId, userId);
                if (order == null)
                    return NotFound();

                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("all")]
        [Authorize(Roles = "SuperAdmin,Admin")]
        public async Task<ActionResult> GetAllOrdersAsync([FromQuery] OrderFilterType filterType = OrderFilterType.All)
        {
            try
            {
                var activeAuthors = await _orderService.GetAllOrdersAsync(filterType);
                return Ok(activeAuthors);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("my-orders/{userId}")]
        [Authorize(Roles = "User,SuperAdmin,Admin")]
        public async Task<ActionResult> GetUserOrdersAsync(int userId, [FromQuery] OrderFilterType filterType = OrderFilterType.All)
        {
            try
            {
                var activeAuthors = await _orderService.GetUserOrdersAsync(userId, filterType);
                return Ok(activeAuthors);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

    }
}