using BookStore.DTOs;
using BookStore.Enums;

namespace BookStore.Services
{
    public interface IOrderService
    {
        Task PlaceOrder(PlaceOrderRequestDTO orderDto);
        Task CancelOrderAsync(int orderId, int userId);
        Task CompleteOrderAsync(int userId, int claimCode);

        Task<OrderResponseDTO?> GetOrderByIdAsync(int orderId, int userId);
        Task<IEnumerable<OrderSummaryResponseDTO>> GetAllOrdersAsync(OrderFilterType filterType);
        Task<IEnumerable<OrderSummaryResponseDTO>> GetUserOrdersAsync(int userId, OrderFilterType filterType);

        Task<bool> HasUserOrderedBookAsync(long userId, int bookId);

    }
}
