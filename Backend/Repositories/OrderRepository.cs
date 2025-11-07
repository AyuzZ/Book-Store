using BookStore.Entities;
using BookStore.Enums;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private ApplicationDBContext _context;
        public OrderRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task PlaceOrder(Order order)
        {
            await _context.Orders.AddAsync(order);
            await _context.SaveChangesAsync();
        }

        public async Task<Order?> GetOrderByIdAsync(int id)
        {
            return await _context.Orders
                .FirstOrDefaultAsync(o => o.OrderId == id);
        }

        public async Task<Order?> GetOrderByClaimCodeandUserIdAsync(int claimCode, int userId)
        {
            return await _context.Orders
                .FirstOrDefaultAsync(o => o.ClaimCode == claimCode && o.UserId == userId);
        }

        public async Task<Order?> GetOrderByIdWithDetailsAsync(int id)
        {
            return await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Book)
                        .ThenInclude(b => b.Authors)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Book)
                        .ThenInclude(b => b.Publication)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Book)
                        .ThenInclude(b => b.Genres)
                .FirstOrDefaultAsync(o => o.OrderId == id);
        }

        public async Task<IEnumerable<Order>> GetAllOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.User)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetPendingOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.OrderStatus == OrderStatus.Pending)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetCompletedOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.OrderStatus == OrderStatus.Completed)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetCancelledOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.OrderStatus == OrderStatus.Cancelled)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetOrdersByUserIdAsync(long userId)
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Order>> GetPendingOrdersByUserIdAsync(long userId)
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.UserId == userId && o.OrderStatus == OrderStatus.Pending)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
        }
        public async Task<IEnumerable<Order>> GetCompletedOrdersByUserIdAsync(long userId)
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.UserId == userId && o.OrderStatus == OrderStatus.Completed)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
        }
        public async Task<IEnumerable<Order>> GetCancelledOrdersByUserIdAsync(long userId)
        {
            return await _context.Orders
                .Include(o => o.User)
                .Where(o => o.UserId == userId && o.OrderStatus == OrderStatus.Cancelled)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
        }

        public async Task<int> GetCompletedOrderCountByUserIdAsync(long userId)
        {
            return await _context.Orders
                .CountAsync(o => o.UserId == userId && o.OrderStatus == OrderStatus.Completed);
        }

        public async Task UpdateOrderAsync(Order order)
        {
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> HasUserOrderedBookAsync(long userId, int bookId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Book)
                .FirstOrDefaultAsync(o => o.UserId == userId && o.OrderStatus == OrderStatus.Completed && o.OrderItems.Any(oi => oi.BookId == bookId));

            return order != null;
        }

    }
}
