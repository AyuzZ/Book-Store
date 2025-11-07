using Microsoft.AspNetCore.SignalR;

namespace BookStore.Hubs
{
    public class NotificationHub : Hub
    {
        private static readonly Dictionary<string, List<string>> _userConnectionMap = new Dictionary<string, List<string>>();

        public async Task RegisterConnection(string userId)
        {
            if (string.IsNullOrEmpty(userId))
                return;

            string connectionId = Context.ConnectionId;

            if (!_userConnectionMap.ContainsKey(userId))
            {
                _userConnectionMap[userId] = new List<string>();
            }

            if (!_userConnectionMap[userId].Contains(connectionId))
            {
                _userConnectionMap[userId].Add(connectionId);
            }

            await Task.CompletedTask;
        }

        public override Task OnDisconnectedAsync(Exception exception)
        {
            string connectionId = Context.ConnectionId;

            // Remove connection ID from any user that might have it
            foreach (var userId in _userConnectionMap.Keys)
            {
                if (_userConnectionMap[userId].Contains(connectionId))
                {
                    _userConnectionMap[userId].Remove(connectionId);
                    break;
                }
            }

            return base.OnDisconnectedAsync(exception);
        }

        public static List<string> GetConnectionsForUser(string userId)
        {
            if (_userConnectionMap.ContainsKey(userId))
            {
                return _userConnectionMap[userId];
            }

            return new List<string>();
        }
    }
}
