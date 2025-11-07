using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IOrderRepository
    {
        Task PlaceOrder(Order order);

        Task<Order?> GetOrderByIdAsync(int id);
        Task<Order?> GetOrderByClaimCodeandUserIdAsync(int claimCode, int userId);
        Task<Order?> GetOrderByIdWithDetailsAsync(int id);

        Task<IEnumerable<Order>> GetAllOrdersAsync();
        Task<IEnumerable<Order>> GetPendingOrdersAsync();
        Task<IEnumerable<Order>> GetCompletedOrdersAsync();
        Task<IEnumerable<Order>> GetCancelledOrdersAsync();

        Task<IEnumerable<Order>> GetOrdersByUserIdAsync(long userId);
        Task<IEnumerable<Order>> GetPendingOrdersByUserIdAsync(long userId);
        Task<IEnumerable<Order>> GetCompletedOrdersByUserIdAsync(long userId);
        Task<IEnumerable<Order>> GetCancelledOrdersByUserIdAsync(long userId);

        Task<int> GetCompletedOrderCountByUserIdAsync(long userId);
        Task UpdateOrderAsync(Order order);

        Task<bool> HasUserOrderedBookAsync(long userId, int bookId);
    }
}
