using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class ReviewRepository : IReviewRepository
    {
        private ApplicationDBContext _context;

        public ReviewRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Review>> GetAllReviewsAsync()
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                .ToListAsync();
        }

        public async Task<Review?> GetReviewByIdAsync(int reviewId)
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Include(b => b.Book.Publication)
                .Include(b => b.Book.Authors)
                .Include(b => b.Book.Genres)
                .FirstOrDefaultAsync(r => r.ReviewId == reviewId);
        }

        public async Task<IEnumerable<Review>> GetReviewsByBookIdAsync(int bookId)
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Where(r => r.BookId == bookId)
                .OrderByDescending(r => r.ReviewDate)
                .ToListAsync();
        }

        public async Task<Review> CreateReviewAsync(Review review)
        {
            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();
            return review;
        }

        public async Task<Review?> UpdateReviewAsync(int reviewId, Review review)
        {
            var existingReview = await _context.Reviews.FindAsync(reviewId);
            if (existingReview == null)
                return null;

            // update review text and rating
            existingReview.ReviewText = review.ReviewText;
            existingReview.Rating = review.Rating;

            _context.Reviews.Update(existingReview);
            await _context.SaveChangesAsync();
            return existingReview;
        }

        public async Task<bool> DeleteReviewAsync(int reviewId)
        {
            var review = await _context.Reviews.FindAsync(reviewId);
            if (review == null)
                return false;

            _context.Reviews.Remove(review);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ReviewExistsAsync(int reviewId)
        {
            return await _context.Reviews.AnyAsync(r => r.ReviewId == reviewId);
        }

        public async Task<bool> UserHasReviewedBookAsync(int userId, int bookId)
        {
            return await _context.Reviews.AnyAsync(r => r.UserId == userId && r.BookId == bookId);
        }
    }
}