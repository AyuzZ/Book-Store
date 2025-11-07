using BookStore.Entities;
namespace BookStore.Repositories
{
    public interface ICartRepoitory
    {
        Task<CartItems> AddtoCartItem(CartItems cartItem);
        Task<List<CartItems>> GetAllCartItems(int UserId);
        Task<CartItems?> GetCartItemByCartIdToDelete(int cartItemId);
        Task<List<CartItems>> GetAllCartItemsToDelete(int userId);
        Task<CartItems?> GetCartItemByCartId(int CartitemId);
        Task<CartItems?> GetCartItemByIds(int BookId, int UserId);
        Task<CartItems?> GetCartItemByIdsIncludingFullBookDetails(int bookid, int UserId);
        Task<CartItems?> GetCartItemByCartIdIncludingFullBookDetails(int cartitemId);
        Task<List<CartItems>> GetAllCartItemsIncludingFullBookDetails(int userId);
        Task<bool> CartItemExistsByCartItemId(int CartitemId);
        Task<bool> UpdateCartItem(CartItems cartItem);
        Task RemoveCartItem(CartItems cartItem);
        Task<bool> RemoveAllCartItems(List<CartItems> cartItems);
    }
}
