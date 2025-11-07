using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;
using Microsoft.AspNetCore.Identity;
namespace BookStore.Services
{
    public class CartService : ICartService
    {
        private readonly IBookService _bookService;
        private readonly ICartRepoitory _cartRepository;
        private readonly UserManager<User> _userManager;
        private readonly IDiscountService _discountService;
        
        public CartService(IBookService bookService, ICartRepoitory cartRepository, UserManager<User> userManager, IDiscountService discountService)
        {
            _cartRepository = cartRepository;
            _userManager = userManager;
            _bookService = bookService;
            _discountService = discountService;
        }

        public async Task<bool> AddToCartItem(CartItemDto cartItemDto)
        {
            if (cartItemDto.UserId <= 0)
                throw new ArgumentException("User Id cannot be zero or negative");

            if (cartItemDto.BookId <= 0)
                throw new ArgumentException("Book Id cannot be zero or negative");

            if (cartItemDto.Quantity <= 0)
                throw new ArgumentException("Quantity cannot be zero or negative");

            var userExists = await _userManager.FindByIdAsync(cartItemDto.UserId.ToString());
            if (userExists == null)
                throw new InvalidOperationException("User not found with given id");

            var book = await _bookService.GetBookEntityById(cartItemDto.BookId);
            if (book == null)
                throw new InvalidOperationException("Book not found");

            if (book.StockQuantity < cartItemDto.Quantity)
                throw new InvalidOperationException("Not enough stock available");

            var existingBookRecord = await _cartRepository.GetCartItemByIds(cartItemDto.BookId, cartItemDto.UserId);

            if (existingBookRecord != null)
            {
                var newQuantity = existingBookRecord.Quantity + cartItemDto.Quantity;

                if (newQuantity > book.StockQuantity)
                    throw new InvalidOperationException("Not enough stock available for the requested quantity");

                existingBookRecord.Quantity = newQuantity;
                existingBookRecord.LineTotal = newQuantity * book.Price;
                // Update the cart item in the database              
                await _cartRepository.UpdateCartItem(existingBookRecord);
                return true;

            }
            else
            {
                var newCartItem = new CartItems
                {
                    BookId = cartItemDto.BookId,
                    Book = book,
                    UserId = cartItemDto.UserId,
                    User = userExists,
                    Quantity = cartItemDto.Quantity,
                    LineTotal = cartItemDto.Quantity * book.Price
                };

                await _cartRepository.AddtoCartItem(newCartItem);
                return true;
            }
        }

        public async Task<CartItemResponseDTO?> GetCartItemByBookIdAndUserId(int bookId, int userId)
        {
            var cartItem = await _cartRepository.GetCartItemByIdsIncludingFullBookDetails(bookId, userId);

            if (cartItem == null)
                throw new InvalidOperationException("Cart item not found");

            IEnumerable<DiscountResponseDTO> discounts = [];
            var activeDiscount = await _discountService.GetActiveDiscountByBookIdAsync(bookId);
            IEnumerable<DiscountResponseDTO>? activeDiscounts = activeDiscount != null ? 
                new List<DiscountResponseDTO> { activeDiscount } : 
                null;

            return ConvertToCartItemResponseDTO(cartItem, activeDiscounts);
        }

        //same as above - only 1 record can exist with a userId and bookId
        public async Task<CartItemResponseDTO> GetCartItemByCartItemId(int cartItemID)
        {
            if (cartItemID <= 0)
            {
                throw new Exception("Cart Id cannot be zero or negative");
            }

            var cartItem = await _cartRepository.GetCartItemByCartIdIncludingFullBookDetails(cartItemID);
            if (cartItem == null)
            {
                throw new Exception("No cart items found for this user.");
            }

            var activeDiscount = await _discountService.GetActiveDiscountByBookIdAsync(cartItem.BookId);

            IEnumerable<DiscountResponseDTO>? activeDiscounts = activeDiscount != null ? 
                new List<DiscountResponseDTO> { activeDiscount } : 
                null;

            return ConvertToCartItemResponseDTO(cartItem, activeDiscounts);
        }

        public async Task<CartResponseDTO?> GetAllCartItemsByUserId(int UserId)
        {
            if (UserId <= 0)
                throw new Exception("User Id cannot be zero or negative");

            var cartItems = await _cartRepository.GetAllCartItemsIncludingFullBookDetails(UserId);
            if (cartItems == null || !cartItems.Any())
                throw new Exception("No cart items found for this user.");

            //checking and applying discounts
            var activeDiscounts = await _discountService.GetAllActiveDiscountsAsync();

            //converting items to their dtos
            var cartItemResponses = cartItems
                .Select(item => ConvertToCartItemResponseDTO(item, activeDiscounts))
                .ToList();
            if (cartItemResponses == null)
                throw new Exception("Cart item dto conversion failed.");

            var cartResponse = new CartResponseDTO
            {
                CartItems = cartItemResponses,
                TotalAmount = cartItemResponses.Sum(item => item.DiscountedLineTotal),
            };
            return cartResponse;
        }

        public async Task<bool> CartItemExistsByCartItemId(int cartItemId)
        {
            return await _cartRepository.CartItemExistsByCartItemId(cartItemId);
        }

        public async Task<bool> UpdateCartItem(int cartItemId, int quantity)
        {
            var existingCartItem = await _cartRepository.GetCartItemByCartId(cartItemId);
            if (existingCartItem == null)
            {
                throw new Exception("Cart item not found");
            }

            if (quantity <= 0)
            {
                await _cartRepository.RemoveCartItem(existingCartItem);
                return true;
            }

            var book = await _bookService.GetBookEntityById(existingCartItem.BookId); ;
            if (book == null)
            {
                throw new Exception("Book not found");
            }
            if (quantity > book.StockQuantity)
            {
                throw new Exception("Not enough stock available");
            }

            existingCartItem.Quantity = quantity;
            // Update the line total based on the new quantity
            existingCartItem.LineTotal = quantity * book.Price;

            // Update in repository
            await _cartRepository.UpdateCartItem(existingCartItem);
            return true;
        }

        public async Task<bool> RemoveCartItem(int CartitemId)
        {
            var cartItem = await _cartRepository.GetCartItemByCartIdToDelete(CartitemId);
            if (cartItem == null)
            {
                throw new Exception("Cart item not found");
            }
            await _cartRepository.RemoveCartItem(cartItem);
            return true;
        }

        public async Task<bool> RemoveAllCartItemsByUserId(int UserId)
        {
            var cartItems = await _cartRepository.GetAllCartItemsToDelete(UserId);
            if (cartItems.Count == 0)
            {
                return false;
            }
            return await _cartRepository.RemoveAllCartItems(cartItems);
        }

        private CartItemResponseDTO ConvertToCartItemResponseDTO(CartItems cartItem, IEnumerable<DiscountResponseDTO>? activeDiscounts = null)
        {

            var bookDiscount = activeDiscounts?.FirstOrDefault(d => d.BookId == cartItem.BookId);

            double discountedLineTotal = cartItem.LineTotal;
            double discountedPercentage = 0;

            if (bookDiscount != null)
            {
                discountedPercentage = bookDiscount.DiscountPercentage;
                discountedLineTotal = cartItem.LineTotal - (cartItem.LineTotal * (discountedPercentage / 100));
            }

            return new CartItemResponseDTO
            {
                CartItemID = cartItem.CartItemID,
                BookId = cartItem.BookId,
                Quantity = cartItem.Quantity,
                LineTotal = cartItem.LineTotal,
                DiscountedLineTotal = discountedLineTotal,
                DiscountedPercentage = discountedPercentage,
                UserId = cartItem.UserId,
                Book = _bookService.ConvertToBookResponseDTO(cartItem.Book),
            };
        }
    }
}
