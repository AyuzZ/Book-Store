using BookStore.DTOs;
using BookStore.Entities;
using System.Threading.Tasks;

namespace BookStore.Services
{
    public interface IDiscountService
    {
        Task CreateDiscountAsync(DiscountCreateDTO discount);

        Task<IEnumerable<DiscountResponseDTO>> GetAllDiscountsAsync();

        Task<IEnumerable<DiscountResponseDTO>> GetAllActiveDiscountsAsync();

        Task<DiscountResponseDTO?> GetDiscountByIdAsync(int id);

        Task<Discount?> GetDiscountEntityByIdAsync(int id);

        Task<IEnumerable<DiscountResponseDTO>> GetDiscountsHistoryByBookIdAsync(int bookId);

        Task<DiscountResponseDTO?> GetActiveDiscountByBookIdAsync(int bookId);

        Task UpdateDiscountAsync(DiscountUpdateDTO discount);

        Task DeleteDiscountAsync(int id);
    }
}
