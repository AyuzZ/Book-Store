using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BookStore.Services
{
    public class ReviewService : IReviewService
    {
        private readonly IReviewRepository _reviewRepository;
        private readonly IBookService _bookService;
        private readonly IOrderService _orderService;
        private UserManager<User> _userManager;

        public ReviewService(IReviewRepository reviewRepository, IBookService bookService, IOrderService orderService, UserManager<User> userManager)
        {
            _reviewRepository = reviewRepository;
            _bookService = bookService;
            _orderService = orderService;
            _userManager = userManager;
        }

        public async Task<IEnumerable<ReviewResponseDTO>> GetAllReviewsAsync()
        {
            var reviews = await _reviewRepository.GetAllReviewsAsync();
            return reviews.Select(ConvertToReviewResponseDTO);
        }

        public async Task<ReviewResponseDTO?> GetReviewByIdAsync(int reviewId)
        {
            if (reviewId <= 0)
                throw new ArgumentException("Review ID must be greater than zero", nameof(reviewId));

            var review = await _reviewRepository.GetReviewByIdAsync(reviewId);
            return review != null ? ConvertToReviewResponseDTO(review) : null;
        }

        public async Task<IEnumerable<ReviewResponseDTO>> GetReviewsByBookIdAsync(int bookId)
        {
            if (bookId <= 0)
                throw new ArgumentException("Book ID must be greater than zero", nameof(bookId));

            var book = await _bookService.GetBookEntityById(bookId);
            if (book == null)
                throw new InvalidOperationException($"Book with ID {bookId} does not exist");

            var reviews = await _reviewRepository.GetReviewsByBookIdAsync(bookId);
            return reviews.Select(ConvertToReviewResponseDTO);
        }

        public async Task<ReviewResponseDTO> CreateReviewAsync(ReviewCreateDTO reviewDto)
        {
            //can review on only successfully ordered books
            if (_orderService.HasUserOrderedBookAsync(reviewDto.UserId, reviewDto.BookId).Result == false)
                throw new InvalidOperationException($"User with ID {reviewDto.UserId} has not successfully ordered this book");

            if (reviewDto.Rating < 1 || reviewDto.Rating > 5)
                throw new ArgumentException("Rating must be between 1 and 5", nameof(reviewDto.Rating));

            // Validate if book exists, also retrieve it
            var book = await _bookService.GetBookEntityById(reviewDto.BookId);
            if (book == null)
                throw new InvalidOperationException($"Book with ID {reviewDto.BookId} does not exist");

            // Validate if user exists, also retrieve it
            var user = await _userManager.FindByIdAsync(reviewDto.UserId.ToString());
            if (user == null)
                throw new InvalidOperationException($"User with ID {reviewDto.UserId} does not exist");

            // Check if user has already reviewed this book
            var userHasReviewed = await _reviewRepository.UserHasReviewedBookAsync(reviewDto.UserId, reviewDto.BookId);
            if (userHasReviewed)
                throw new InvalidOperationException($"User with ID {reviewDto.UserId} has already reviewed this book");

            var review = new Review
            {
                ReviewText = reviewDto.ReviewText,
                Rating = reviewDto.Rating,
                UserId = reviewDto.UserId,
                User = user,
                BookId = reviewDto.BookId,
                Book = book,
                ReviewDate = DateTime.UtcNow
            };

            var createdReview = await _reviewRepository.CreateReviewAsync(review);
            //update rating
            book.RatingCount++;
            book.AverageRating = ((book.AverageRating * (book.RatingCount - 1)) + review.Rating) / book.RatingCount;
            await _bookService.UpdateBookRatingAsync(book);

            return ConvertToReviewResponseDTO(createdReview);
        }

        public async Task<bool> HasUserOrderBookSuccessfully(long userId, int bookId)
        {
            return await _orderService.HasUserOrderedBookAsync(userId, bookId);
        }

        public async Task<ReviewResponseDTO?> UpdateReviewAsync(int reviewId, ReviewUpdateDTO reviewDto)
        {
            if (reviewId <= 0)
                throw new ArgumentException("Review ID must be greater than zero", nameof(reviewId));

            if (reviewDto.Rating < 1 || reviewDto.Rating > 5)
                throw new ArgumentException("Rating must be between 1 and 5", nameof(reviewDto.Rating));

            // Check if review exists
            var existingReview = await _reviewRepository.GetReviewByIdAsync(reviewId);
            if (existingReview == null)
                return null;

            var review = new Review
            {
                ReviewId = reviewId,
                ReviewText = reviewDto.ReviewText,
                Rating = reviewDto.Rating,
                // Maintain original values that aren't being updated
                BookId = existingReview.BookId,
                Book = existingReview.Book,
                UserId = existingReview.UserId,
                User = existingReview.User,
                ReviewDate = existingReview.ReviewDate
            };

            var updatedReview = await _reviewRepository.UpdateReviewAsync(reviewId, review);
            return updatedReview != null ? ConvertToReviewResponseDTO(updatedReview) : null;
        }

        public async Task<bool> DeleteReviewAsync(int reviewId)
        {
            if (reviewId <= 0)
                throw new ArgumentException("Review ID must be greater than zero", nameof(reviewId));

            return await _reviewRepository.DeleteReviewAsync(reviewId);
        }

        private ReviewResponseDTO ConvertToReviewResponseDTO(Review review)
        {
            return new ReviewResponseDTO
            {
                ReviewId = review.ReviewId,
                ReviewText = review.ReviewText,
                Rating = review.Rating,
                ReviewDate = review.ReviewDate,
                UserId = review.UserId,
                UserName = review.User?.UserName ?? "Unknown User", // Safeguard if User is null
                Book = _bookService.ConvertToBookResponseDTO(review.Book)
            };
        }
    }
}