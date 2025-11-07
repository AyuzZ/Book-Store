using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IReviewRepository
    {
        Task<IEnumerable<Review>> GetAllReviewsAsync();
        Task<Review?> GetReviewByIdAsync(int reviewId);
        Task<IEnumerable<Review>> GetReviewsByBookIdAsync(int bookId);
        Task<Review> CreateReviewAsync(Review review);
        Task<Review?> UpdateReviewAsync(int reviewId, Review review);
        Task<bool> DeleteReviewAsync(int reviewId);
        Task<bool> ReviewExistsAsync(int reviewId);
        Task<bool> UserHasReviewedBookAsync(int userId, int bookId);
    }
}