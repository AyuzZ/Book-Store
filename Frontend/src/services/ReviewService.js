import axios from "axios";

class ReviewService {
  static BASE_URL = "https://localhost:7005/api/Review";

  /**
   * Get all reviews (Admin/SuperAdmin sees everything)
   */
  static async getAllReviews() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${ReviewService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.getAllReviews");
      throw err;
    }
  }

  /**
   * Get a review by ID
   */
  static async getReviewById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${ReviewService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.getReviewById");
      throw err;
    }
  }

  /**
   * Get reviews by Book ID
   */
  static async getReviewsByBookId(bookId) {
    try {
      const response = await axios.get(`${ReviewService.BASE_URL}/book/${bookId}`);
      return response;
    } catch (err) {
      console.log("error in ReviewService.getReviewsByBookId");
      throw err;
    }
  }

  /**
   * Create a new review (User)
   */
  static async createReview(reviewCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${ReviewService.BASE_URL}`, reviewCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.createReview");
      throw err;
    }
  }

  /**
   * Update a review (User)
   */
  static async updateReview(id, reviewUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${ReviewService.BASE_URL}/${id}`, reviewUpdateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.updateReview");
      throw err;
    }
  }

  /**
   * Delete a review (User/Admin/SuperAdmin)
   */
  static async deleteReview(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.delete(`${ReviewService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.deleteReview");
      throw err;
    }
  }

  /**
   * Check if a user has successfully ordered a book (can review)
   */
  static async canUserReviewBook(userId, bookId) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${ReviewService.BASE_URL}/can-review-book/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { userId: userId },
      });
      return response;
    } catch (err) {
      console.log("error in ReviewService.canUserReviewBook");
      throw err;
    }
  }
}

export default ReviewService;
