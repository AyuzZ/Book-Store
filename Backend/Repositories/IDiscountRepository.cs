using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IDiscountRepository
    {
        Task CreateDiscountAsync(Discount discount);

        Task UpdateDiscount(Discount discount);

        Task DeleteDiscount(Discount discount);

        Task<IEnumerable<Discount>> GetAllDiscountsAsync();

        Task<Discount?> GetDiscountByIdAsync(int id);

        Task<IEnumerable<Discount>> GetDiscountsHistoryByBookIdAsync(int bookId);

        Task<IEnumerable<Discount>> GetAllActiveDiscountsAsync();

        Task<Discount?> GetActiveDiscountByBookIdAsync(int bookId);

        Task<bool> HasOverlappingDiscountsAsync(int bookId, DateTime startDate, DateTime endDate, int? discountIdToExclude = null);
    }
}
