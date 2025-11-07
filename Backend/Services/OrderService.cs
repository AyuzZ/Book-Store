using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Enums;
using BookStore.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BookStore.Services
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly IBookService _bookService;
        private readonly IEmailService _emailService;
        private readonly UserManager<User> _userManager;

        public OrderService(IOrderRepository orderRepository, IBookService bookService, IEmailService emailService, UserManager<User> userManager)
        {
            _orderRepository = orderRepository;
            _bookService = bookService;
            _emailService = emailService;
            _userManager = userManager;
        }

        public async Task PlaceOrder(PlaceOrderRequestDTO orderDto)
        {
            //input validation
            if (orderDto == null)
                throw new ArgumentNullException(nameof(orderDto));
            if (orderDto.UserId <= 0)
                throw new ArgumentException("User Id must be greater than 0");
            var user = await _userManager.FindByIdAsync(orderDto.UserId.ToString());
            if (user == null)
                throw new InvalidOperationException("User not found with given id");

            //validating books and their quantities
            foreach (var item in orderDto.CartItems)
            {
                var book = await _bookService.GetBookEntityById(item.BookId);
                if (book == null)
                    throw new InvalidOperationException($"Book with ID {item.BookId} does not exist");
                if (book.StockQuantity < item.Quantity)
                    throw new InvalidOperationException($"Not enough stock available for book with ID {item.BookId}");
            }

            double discountPercentage = 0;
            //total books ordered
            int totalOrderedQuantity = orderDto.CartItems.Sum(item => item.Quantity);
            if (totalOrderedQuantity >= 5) //if it contains 5 books or more, provide 5% discount
                discountPercentage += 5;

            //total successful orders
            int completedOrderCount = await _orderRepository.GetCompletedOrderCountByUserIdAsync(orderDto.UserId);
            if ((completedOrderCount >= 10) && (completedOrderCount + 1) % 10 == 1) //starts at 10, for every 10th order
                discountPercentage += 10;

            //calulating total and discounted totals
            double totalAmount = orderDto.CartItems.Sum(item => item.LineTotal);
            double totalAfterBookDiscounts = orderDto.CartItems.Sum(item => item.DiscountedLineTotal);

            //applying the 5% or 10% on top of the existing individual book discounts if any.
            double finalTotal = totalAfterBookDiscounts - (totalAfterBookDiscounts * (discountPercentage / 100));

            //creating order items
            var orderItems = new List<OrderItem>();
            foreach (var item in orderDto.CartItems)
            {
                //stock quantity updated only after successful order
                orderItems.Add(new OrderItem
                {
                    BookId = item.BookId,
                    Quantity = item.Quantity,
                    LineTotal = item.LineTotal,
                    DiscountedPercentage = item.DiscountedPercentage,
                    DiscountedLineTotal = item.DiscountedLineTotal,
                });
            }

            //creating order
            var order = new Order
            {
                UserId = orderDto.UserId,
                User = user,
                TotalAmount = totalAmount,
                TotalAmountWithIndividualBooksDiscount = totalAfterBookDiscounts,
                DiscountedPercentage = discountPercentage,
                FinalTotal = finalTotal,
                ClaimCode = GenerateClaimCode(),
                OrderStatus = OrderStatus.Pending,
                OrderDate = DateTime.UtcNow,
                OrderItems = orderItems
            };

            // Place the order
            await _orderRepository.PlaceOrder(order);

            //send email after order is placed
            await _emailService.SendOrderPlacedEmailAsync(
                user.Email,
                user.Id, //member id is the user id
                order.ClaimCode,
                order.OrderId,
                order.TotalAmount,
                order.TotalAmountWithIndividualBooksDiscount,
                order.DiscountedPercentage,
                order.FinalTotal,
                order.OrderStatus.ToString(),
                order.OrderDate
            );
        }

        public async Task CancelOrderAsync(int orderId, int userId)
        {
            //input validation
            if (orderId <= 0)
                throw new ArgumentException("Order Id must be greater than 0");
            if (userId <= 0)
                throw new ArgumentException("User Id must be greater than 0");

            //retrieve order
            var order = await _orderRepository.GetOrderByIdAsync(orderId);
            if (order == null)
                throw new InvalidOperationException($"Order with ID {orderId} does not exist");

            //verify order and userId
            if (order.UserId != userId)
                throw new UnauthorizedAccessException("User is not authorized to cancel this order");

            //should be in pending status
            if (order.OrderStatus != OrderStatus.Pending)
                throw new InvalidOperationException($"Order with status {order.OrderStatus} cannot be canceled");

            //update order status
            order.OrderStatus = OrderStatus.Cancelled;
            //save changes
            await _orderRepository.UpdateOrderAsync(order);
        }

        public async Task CompleteOrderAsync(int userId, int claimCode)
        {
            //input validation
            if (userId <= 0)
                throw new ArgumentException("User Id must be greater than 0");
            if (claimCode <= 0)
                throw new ArgumentException("Claim code must be valid");

            //verifying user
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null)
                throw new InvalidOperationException("User not found with given id");

            //get the order by claim code and user id
            var order = await _orderRepository.GetOrderByClaimCodeandUserIdAsync(claimCode, userId);
            if (order == null)
                throw new InvalidOperationException($"Order with claim code {claimCode} does not exist for user id {userId}");

            //verify the order belongs to the user 
            if (order.UserId != userId)
                throw new UnauthorizedAccessException("User is not authorized to complete this order");

            //check if order can be completed (only pending orders can be completed)
            if (order.OrderStatus != OrderStatus.Pending)
                throw new InvalidOperationException($"Order with status {order.OrderStatus} cannot be completed");

            // Update order status
            order.OrderStatus = OrderStatus.Completed;

            // Update book quantities (decrease stock)
            foreach (var item in order.OrderItems)
            {
                var book = await _bookService.GetBookEntityById(item.BookId);
                if (book != null)
                {
                    if (book.StockQuantity < item.Quantity)
                        throw new InvalidOperationException($"Not enough stock available for book with ID {item.BookId}");

                    book.StockQuantity -= item.Quantity;
                    book.SoldCount += item.Quantity;
                    await _bookService.UpdateBookQuantityAsync(book);
                }
            }

            await _orderRepository.UpdateOrderAsync(order);
        }

        public async Task<OrderResponseDTO?> GetOrderByIdAsync(int orderId, int userId)
        {
            //input validation
            if (orderId <= 0)
                throw new ArgumentException("Order Id must be greater than 0");
            if (userId <= 0)
                throw new ArgumentException("User Id must be greater than 0");

            var order = await _orderRepository.GetOrderByIdWithDetailsAsync(orderId);
            if (order == null)
                return null;

            if (order.UserId != userId)
                throw new UnauthorizedAccessException("User is not authorized to view this order");

            // Map the order entity to DTO
            return ConvertToOrderResponseDTO(order);
        }

        public async Task<IEnumerable<OrderSummaryResponseDTO>> GetAllOrdersAsync(OrderFilterType filterType)
        {
            // Get orders based on filter type
            IEnumerable<Order> orders;
            switch (filterType)
            {
                case OrderFilterType.Pending:
                    orders = await _orderRepository.GetPendingOrdersAsync();
                    break;
                case OrderFilterType.Completed:
                    orders = await _orderRepository.GetCompletedOrdersAsync();
                    break;
                case OrderFilterType.Cancelled:
                    orders = await _orderRepository.GetCancelledOrdersAsync();
                    break;
                case OrderFilterType.All:
                default:
                    orders = await _orderRepository.GetAllOrdersAsync();
                    break;
            }

            // Map to DTOs
            return orders.Select(ConvertOrderToOrderSummaryDTO);
        }

        public async Task<IEnumerable<OrderSummaryResponseDTO>> GetUserOrdersAsync(int userId, OrderFilterType filterType)
        {
            // Input validation
            if (userId <= 0)
                throw new ArgumentException("User Id must be greater than 0");

            // Get user orders based on filter type
            IEnumerable<Order> orders;
            switch (filterType)
            {
                case OrderFilterType.Pending:
                    orders = await _orderRepository.GetPendingOrdersByUserIdAsync(userId);
                    break;
                case OrderFilterType.Completed:
                    orders = await _orderRepository.GetCompletedOrdersByUserIdAsync(userId);
                    break;
                case OrderFilterType.Cancelled:
                    orders = await _orderRepository.GetCancelledOrdersByUserIdAsync(userId);
                    break;
                case OrderFilterType.All:
                default:
                    orders = await _orderRepository.GetOrdersByUserIdAsync(userId);
                    break;
            }

            // Map to DTOs
            return orders.Select(ConvertOrderToOrderSummaryDTO);
        }

        public async Task<bool> HasUserOrderedBookAsync(long userId, int bookId)
        {
            // Input validation
            if (userId <= 0)
                throw new ArgumentException("User Id must be greater than 0");
            if (bookId <= 0)
                throw new ArgumentException("Book Id must be greater than 0");
            return await _orderRepository.HasUserOrderedBookAsync(userId, bookId);
        }

        private int GenerateClaimCode()
        {
            var random = new Random();
            return random.Next(100000, 999999);
        }

        private OrderResponseDTO ConvertToOrderResponseDTO(Order order)
        {
            return new OrderResponseDTO
            {
                OrderId = order.OrderId,
                UserId = order.UserId,
                User = new UserResponseDTO
                {
                    UserId = order.User.Id,
                    UserName = order.User.UserName,
                    Email = order.User.Email,
                },
                TotalAmount = order.TotalAmount,
                TotalAmountWithIndividualBooksDiscount = order.TotalAmountWithIndividualBooksDiscount,
                DiscountedPercentage = order.DiscountedPercentage,
                FinalTotal = order.FinalTotal,
                ClaimCode = order.ClaimCode,
                OrderStatus = order.OrderStatus.ToString(),
                TotalItems = order.OrderItems?.Sum(oi => oi.Quantity) ?? 0,
                OrderDate = order.OrderDate,
                OrderItems = order.OrderItems.Select(item => new OrderItemResponseDTO
                {
                    OrderItemId = item.OrderItemId,
                    Quantity = item.Quantity,
                    BookId = item.BookId,
                    BookTitle = item.Book.Title,
                    Authors = item.Book.Authors.Select(a => a.Name).ToList(),
                    LineTotal = item.LineTotal,
                    DiscountedPercentage = item.DiscountedPercentage,
                    DiscountedLineTotal = item.DiscountedLineTotal
                }).ToList()
            };
        }

        private OrderSummaryResponseDTO ConvertOrderToOrderSummaryDTO(Order order)
        {
            return new OrderSummaryResponseDTO
            {
                OrderId = order.OrderId,
                UserId = order.UserId,
                User = new UserResponseDTO
                {
                    UserId = order.User.Id,
                    UserName = order.User.UserName,
                    Email = order.User.Email,
                },
                TotalAmount = order.TotalAmount,
                TotalAmountWithIndividualBooksDiscount = order.TotalAmountWithIndividualBooksDiscount,
                DiscountedPercentage = order.DiscountedPercentage,
                FinalTotal = order.FinalTotal,
                ClaimCode = order.ClaimCode,
                OrderStatus = order.OrderStatus.ToString(),
                TotalItems = order.OrderItems?.Sum(oi => oi.Quantity) ?? 0,
                OrderDate = order.OrderDate,
            };
        }
    }
}
