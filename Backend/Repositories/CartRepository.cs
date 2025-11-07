using BookStore.Entities;
using Microsoft.EntityFrameworkCore;
namespace BookStore.Repositories
{
    public class CartRepository : ICartRepoitory
    {
        private ApplicationDBContext _context;
        public CartRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<CartItems> AddtoCartItem(CartItems cartItem)

        {
            await _context.CartItems.AddAsync(cartItem);
            await _context.SaveChangesAsync();
            return cartItem;
        }

        public async Task<CartItems?> GetCartItemByIds(int bookid, int UserId)
        {
            return await _context.CartItems
                .Include(b => b.Book)
                .FirstOrDefaultAsync(b => (b.BookId == bookid) && (b.UserId == UserId));
        }

        public async Task<CartItems?> GetCartItemByIdsIncludingFullBookDetails(int bookid, int UserId)
        {
            return await _context.CartItems
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                .FirstOrDefaultAsync(b => (b.BookId == bookid) && (b.UserId == UserId));
        }

        public async Task<CartItems?> GetCartItemByCartId(int cartitemId)
        {
            var cartitem = await _context.CartItems
                .Include(c => c.Book)
                .FirstOrDefaultAsync(c => c.CartItemID == cartitemId);

            return cartitem;
        }

        public async Task<CartItems?> GetCartItemByCartIdIncludingFullBookDetails(int cartitemId)
        {
            var cartitem = await _context.CartItems
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                .FirstOrDefaultAsync(c => c.CartItemID == cartitemId);

            return cartitem;
        }

        public async Task<List<CartItems>> GetAllCartItems(int userId)
        {
            var cartItems = await _context.CartItems
                .Include(c => c.Book)
                .Where(c => c.UserId == userId)
                .ToListAsync();
            return cartItems;
        }

        public async Task<List<CartItems>> GetAllCartItemsIncludingFullBookDetails(int userId)
        {
            var cartItems = await _context.CartItems
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                .Where(c => c.UserId == userId)
                .ToListAsync();
            return cartItems;
        }

        public async Task<CartItems?> GetCartItemByCartIdToDelete(int cartItemId)
        {
            var cartitem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.CartItemID == cartItemId);

            return cartitem;
        }

        public async Task<List<CartItems>> GetAllCartItemsToDelete(int userId)
        {
            var cartItems = await _context.CartItems
                .Where(c => c.UserId == userId)
                .ToListAsync();
            return cartItems;
        }


        public async Task<bool> CartItemExistsByCartItemId(int CartitemId)
        {
            return await _context.CartItems.AnyAsync(c => c.CartItemID == CartitemId);
        }

        public async Task<bool> UpdateCartItem(CartItems cartItem)
        {
            _context.CartItems.Update(cartItem);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task RemoveCartItem(CartItems cartItem)
        {
            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> RemoveAllCartItems(List<CartItems> cartItems)
        {    
            _context.CartItems.RemoveRange(cartItems);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}