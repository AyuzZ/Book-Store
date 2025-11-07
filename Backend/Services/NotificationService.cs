using BookStore.DTOs;
using BookStore.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace BookStore.Services
{
    public class NotificationService : INotificationService
    {
        private readonly IHubContext<NotificationHub> _hubContext;

        public NotificationService(IHubContext<NotificationHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task NotifyOrderCompletedAsync(int userId, int orderId, List<BookNotificationDTO> books)
        {
            var connections = NotificationHub.GetConnectionsForUser(userId.ToString());

            if (connections.Count > 0)
            {
                var notificationModel = new
                {
                    OrderId = orderId,
                    Message = "Your order has been successfully completed!",
                    Books = books
                };

                foreach (var connectionId in connections)
                {
                    await _hubContext.Clients.Client(connectionId).SendAsync("OrderCompleted", notificationModel);
                }
            }
        }
    }
}
