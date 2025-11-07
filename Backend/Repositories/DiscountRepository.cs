using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
	public class DiscountRepository : IDiscountRepository
    {
		private ApplicationDBContext _context;

		public DiscountRepository(ApplicationDBContext context)
		{
			_context = context;
		}
        public async Task CreateDiscountAsync(Discount discount)
        {
            await _context.Discounts.AddAsync(discount);
            await _context.SaveChangesAsync();
        }
        public async Task UpdateDiscount(Discount discount)
        {
            _context.Discounts.Update(discount);
            await _context.SaveChangesAsync();
        }
        public async Task DeleteDiscount(Discount discount)
        {
            _context.Discounts.Remove(discount);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Discount>> GetAllDiscountsAsync()
		{
			return await _context.Discounts.ToListAsync();
		}

		public async Task<Discount?> GetDiscountByIdAsync(int id)
		{
			return await _context.Discounts.FindAsync(id);
		}

        public async Task<IEnumerable<Discount>> GetDiscountsHistoryByBookIdAsync(int bookId)
        {
            return await _context.Discounts
                .Where(d => d.BookId == bookId)
                .OrderByDescending(d => d.StartDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Discount>> GetAllActiveDiscountsAsync()
        {
            var currentDate = DateTime.UtcNow;
            return await _context.Discounts
                .Where(d => d.StartDate <= currentDate && d.EndDate >= currentDate)
                .ToListAsync();
        }

        public async Task<Discount?> GetActiveDiscountByBookIdAsync(int bookId)
        {
            var currentDate = DateTime.UtcNow;
            return await _context.Discounts
                .FirstOrDefaultAsync(d => d.BookId == bookId
                                        && d.StartDate <= currentDate
                                        && d.EndDate >= currentDate);
        }

        public async Task<bool> HasOverlappingDiscountsAsync(int bookId, DateTime startDate, DateTime endDate, int? discountIdToExclude = null)
        {
            IQueryable<Discount> query = _context.Discounts
                .Where(d => d.BookId == bookId);

            //exluding the current discount, as it will match with itself when updating
            if (discountIdToExclude.HasValue)
            {
                query = query.Where(d => d.DiscountId != discountIdToExclude.Value);
            }

            //return true if any other matches the condition
            return await query.AnyAsync(d =>
                (startDate <= d.EndDate && endDate >= d.StartDate));
        }

    }
}