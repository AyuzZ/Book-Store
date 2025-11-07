import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import CartService from "@/services/CartService";
import BookService from "@/services/BookService";
import ReviewService from "@/services/ReviewService";
import { useAuth } from "@/contexts/AuthContext";
import { Star, StarHalf, Edit, Trash, Send } from "lucide-react";

const BookDetails = () => {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [canReview, setCanReview] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [userReview, setUserReview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { hasRole, user } = useAuth();

  useEffect(() => {
    const fetchBookDetails = async () => {
      try {
        const response = await BookService.getBookById(bookId);
        setBook(response.data);
      } catch (err) {
        setError("Error fetching book details.");
        console.error(err);
      }
    };

    const fetchReviews = async () => {
      try {
        const response = await ReviewService.getReviewsByBookId(bookId);
        setReviews(response.data);

        // Check if user already has a review
        if (user) {
          const userReview = response.data.find(
            (r) => r.userId === parseInt(localStorage.getItem("userId"))
          );
          if (userReview) {
            setUserReview(userReview);
            setReviewText(userReview.reviewText);
            setRating(userReview.rating);
          }
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    };

    const checkCanReview = async () => {
      if (user) {
        try {
          const response = await ReviewService.canUserReviewBook(
            localStorage.getItem("userId"),
            bookId
          );
          setCanReview(response.data);
        } catch (err) {
          console.error("Error checking if user can review:", err);
        }
      }
    };

    fetchBookDetails();
    fetchReviews();
    checkCanReview();
  }, [bookId, user]);

  const handleAddToCart = async () => {
    const cartItemDto = {
      bookId: book.bookId,
      userId: localStorage.getItem("userId"),
      quantity: quantity,
    };

    try {
      const response = await CartService.addToCart(cartItemDto);
      if (response.status === 200) {
        alert("Book added to cart successfully!");
      }
    } catch (err) {
      console.log(err);
      alert("Error adding to cart.");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (isEditing && userReview) {
        // Update existing review
        const reviewUpdateDTO = {
          reviewText,
          rating,
        };
        await ReviewService.updateReview(userReview.reviewId, reviewUpdateDTO);
        alert("Review updated successfully!");
      } else {
        // Create new review
        const reviewCreateDTO = {
          reviewText,
          rating,
          userId: localStorage.getItem("userId"),
          bookId: parseInt(bookId),
        };
        await ReviewService.createReview(reviewCreateDTO);
        alert("Review submitted successfully!");
      }

      // Refresh reviews
      const response = await ReviewService.getReviewsByBookId(bookId);
      setReviews(response.data);

      // Reset form if it was a new review
      if (!isEditing) {
        setReviewText("");
        setRating(5);
      }
      setIsEditing(false);
    } catch (err) {
      console.error("Error submitting review:", err);
      alert("Error submitting review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      try {
        await ReviewService.deleteReview(reviewId);
        alert("Review deleted successfully!");

        // Refresh reviews
        const response = await ReviewService.getReviewsByBookId(bookId);
        setReviews(response.data);

        // Reset user review data
        setUserReview(null);
        setReviewText("");
        setRating(5);
        setIsEditing(false);
      } catch (err) {
        console.error("Error deleting review:", err);
        alert("Error deleting review. Please try again.");
      }
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} fill="#FFD700" color="#FFD700" size={20} />);
    }

    if (hasHalfStar) {
      stars.push(<StarHalf key="half" fill="#FFD700" color="#FFD700" size={20} />);
    }

    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} color="#FFD700" size={20} />);
    }

    return stars;
  };

  const renderRatingSelector = () => {
    return (
      <div className="flex items-center mb-4">
        <span className="mr-2 text-gray-700">Rating:</span>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="focus:outline-none mr-1"
          >
            <Star size={24} fill={rating >= star ? "#FFD700" : "transparent"} color="#FFD700" />
          </button>
        ))}
      </div>
    );
  };

  if (error) return <div>{error}</div>;
  if (!book) return <div>Loading...</div>;

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : "No ratings yet";

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col md:flex-row bg-white rounded-lg shadow-lg mb-6">
        <div className="md:w-1/2 p-4">
          <img
            src={book.imageUrl}
            alt={book.title}
            className="w-full h-auto rounded-lg object-cover"
          />
        </div>
        <div className="md:w-1/2 p-4">
          <h2 className="text-2xl font-semibold text-gray-900">{book.title}</h2>
          <p className="text-gray-700 mb-4">{book.description}</p>

          <div className="flex items-center mb-4">
            <span className="text-lg font-medium text-gray-900">Price: </span>
            <span className="text-lg text-green-500 ml-2">Rs {book.price}</span>
          </div>

          <div className="flex items-center mb-4">
            <span className="text-lg font-medium text-gray-900">Rating: </span>
            <span className="text-lg text-amber-500 ml-2 flex items-center">
              {typeof averageRating === "string" ? (
                averageRating
              ) : (
                <>
                  {averageRating}
                  <span className="ml-2 flex">{renderStars(parseFloat(averageRating))}</span>
                  <span className="ml-2 text-gray-500">({reviews.length} reviews)</span>
                </>
              )}
            </span>
          </div>

          {hasRole("User") && (
            <>
              <div className="flex items-center mb-4">
                <label htmlFor="quantity" className="mr-2 text-gray-700">
                  Quantity:
                </label>
                <input
                  type="number"
                  id="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, e.target.value))}
                  min="1"
                  className="border border-gray-300 rounded-md p-2 w-16 text-gray-700"
                />
              </div>

              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={handleAddToCart}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md"
                >
                  Add to Cart
                </button>
              </div>
            </>
          )}

          <div className="mt-4">
            <h3 className="font-semibold text-lg text-gray-900">Genres:</h3>
            <ul className="list-disc pl-5">
              {book.genres.map((genre) => (
                <li key={genre.genreId} className="text-gray-700">
                  {genre.name}: {genre.description}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold text-lg text-gray-900">Authors:</h3>
            <ul className="list-disc pl-5">
              {book.authors.map((author) => (
                <li key={author.authorId} className="text-gray-700">
                  {author.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Reviews</h2>

        {/* Review Form - only shown if user can review */}
        {hasRole("User") && (canReview || userReview) && (
          <div className="mb-8 p-4 border border-gray-200 rounded-lg">
            <h3 className="text-xl font-medium text-gray-800 mb-3">
              {isEditing ? "Edit Your Review" : userReview ? "Your Review" : "Write a Review"}
            </h3>

            {!isEditing && userReview ? (
              <div className="mb-4">
                <div className="flex items-center mb-2">
                  <div className="flex mr-4">{renderStars(userReview.rating)}</div>
                  <span className="text-gray-500 text-sm">
                    Posted on {new Date(userReview.reviewDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-gray-700">{userReview.reviewText}</p>
                <div className="mt-3 flex">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center mr-3 text-blue-500 hover:text-blue-700"
                  >
                    <Edit size={16} className="mr-1" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteReview(userReview.reviewId)}
                    className="flex items-center text-red-500 hover:text-red-700"
                  >
                    <Trash size={16} className="mr-1" /> Delete
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                {renderRatingSelector()}

                <div className="mb-4">
                  <label htmlFor="reviewText" className="block text-gray-700 mb-2">
                    Your Review:
                  </label>
                  <textarea
                    id="reviewText"
                    rows="4"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 text-gray-700"
                    placeholder="Share your thoughts about this book..."
                    required
                  />
                </div>

                <div className="flex justify-end">
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setReviewText(userReview.reviewText);
                        setRating(userReview.rating);
                      }}
                      className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-md mr-2"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-md flex items-center"
                  >
                    <Send size={16} className="mr-2" />
                    {isSubmitting ? "Submitting..." : isEditing ? "Update Review" : "Submit Review"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <div>
            {reviews
              .filter((review) => !userReview || review.reviewId !== userReview.reviewId)
              .map((review) => (
                <div key={review.reviewId} className="mb-6 border-b border-gray-200 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{review.userName}</h4>
                      <div className="flex items-center mt-1">
                        <div className="flex mr-2">{renderStars(review.rating)}</div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.reviewDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {hasRole("Admin") && (
                      <button
                        onClick={() => handleDeleteReview(review.reviewId)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash size={16} />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-gray-700">{review.reviewText}</p>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-gray-500">No reviews yet. Be the first to review this book!</p>
        )}

        {/* Message for users who cannot review */}
        {hasRole("User") && !canReview && !userReview && (
          <div className="bg-gray-100 p-4 rounded-lg mt-4">
            <p className="text-gray-700">
              You can only review books that you have purchased and received.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookDetails;
