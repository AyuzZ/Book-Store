import axios from "axios";

class BookmarkService {
  static BASE_URL = "https://localhost:7005/api/Bookmark";

  /**
   * Add a book to user's bookmarks
   * @param {number} userId - The ID of the user
   * @param {number} bookId - The ID of the book to bookmark
   * @returns {Promise} - Promise representing the API call
   */
  static async addToBookmark(userId, bookId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${BookmarkService.BASE_URL}/add-to-bookmark`,
        { userId, bookId },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.addToBookmark");
      throw err;
    }
  }

  /**
   * Get all bookmarks for a specific user
   * @param {number} userId - The ID of the user
   * @returns {Promise} - Promise representing the API call
   */
  static async getUserBookmarks(userId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BookmarkService.BASE_URL}/get-user-bookmarks/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.getUserBookmarks");
      throw err;
    }
  }

  /**
   * Check if a book is bookmarked by a specific user
   * @param {number} userId - The ID of the user
   * @param {number} bookId - The ID of the book
   * @returns {Promise} - Promise representing the API call
   */
  static async isBookmarked(userId, bookId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BookmarkService.BASE_URL}/get-bookmark-by-book-and-user`,
        {
          params: { userId, bookId },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.isBookmarked");
      throw err;
    }
  }

  /**
   * Get a specific bookmark by ID
   * @param {number} bookmarkId - The ID of the bookmark
   * @returns {Promise} - Promise representing the API call
   */
  static async getBookmarkById(bookmarkId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${BookmarkService.BASE_URL}/get-bookmark/${bookmarkId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.getBookmarkById");
      throw err;
    }
  }

  /**
   * Remove a specific bookmark
   * @param {number} bookmarkId - The ID of the bookmark to remove
   * @returns {Promise} - Promise representing the API call
   */
  static async removeBookmark(bookmarkId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${BookmarkService.BASE_URL}/remove-bookmark/${bookmarkId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.removeBookmark");
      throw err;
    }
  }

  /**
   * Clear all bookmarks for a specific user
   * @param {number} userId - The ID of the user
   * @returns {Promise} - Promise representing the API call
   */
  static async clearAllBookmarks(userId) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${BookmarkService.BASE_URL}/clear-users-bookmarks/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response;
    } catch (err) {
      console.log("Error in BookmarkService.clearAllBookmarks");
      throw err;
    }
  }
}

export default BookmarkService;