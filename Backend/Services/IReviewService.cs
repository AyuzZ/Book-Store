using BookStore.DTOs;

namespace BookStore.Services
{
    public interface IReviewService
    {
        Task<IEnumerable<ReviewResponseDTO>> GetAllReviewsAsync();
        Task<ReviewResponseDTO?> GetReviewByIdAsync(int reviewId);
        Task<IEnumerable<ReviewResponseDTO>> GetReviewsByBookIdAsync(int bookId);
        Task<ReviewResponseDTO> CreateReviewAsync(ReviewCreateDTO reviewDto);
        Task<ReviewResponseDTO?> UpdateReviewAsync(int reviewId, ReviewUpdateDTO reviewDto);
        Task<bool> DeleteReviewAsync(int reviewId);
        Task<bool> HasUserOrderBookSuccessfully(long userId, int bookId);
    }
}