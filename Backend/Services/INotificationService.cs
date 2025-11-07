using BookStore.DTOs;

namespace BookStore.Services
{
    public interface INotificationService
    {
        Task NotifyOrderCompletedAsync(int userId, int orderId, List<BookNotificationDTO> books);
    }
}
