using BookStore.DTOs;
namespace BookStore.Services
{
    public interface ICartService
    {
        Task<bool> AddToCartItem(CartItemDto cartItemDto);
        Task<CartItemResponseDTO?> GetCartItemByBookIdAndUserId(int bookId, int userId);
        Task<CartItemResponseDTO> GetCartItemByCartItemId(int cartItemID);
        Task<CartResponseDTO?> GetAllCartItemsByUserId(int userId);
        Task<bool> UpdateCartItem(int cartItemId, int quantity);
        Task<bool> RemoveCartItem(int cartItemId);
        Task<bool> RemoveAllCartItemsByUserId(int userId);
    }
}
