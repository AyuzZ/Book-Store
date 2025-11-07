import axios from "axios";

class AuthorService {
  static BASE_URL = "https://localhost:7005/api/Author";

  /**
   * Get all authors including soft-deleted ones
   */
  static async getAllAuthors() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${AuthorService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthorService.getAllAuthors");
      throw err;
    }
  }

  /**
   * Get only active (non-deleted) authors
   */
  static async getActiveAuthors() {
    try {
      const response = await axios.get(`${AuthorService.BASE_URL}/active`);
      return response;
    } catch (err) {
      console.log("error in AuthorService.getActiveAuthors");
      throw err;
    }
  }

  /**
   * Get a specific author by ID
   */
  static async getAuthorById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${AuthorService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthorService.getAuthorById");
      throw err;
    }
  }

  /**
   * Create a new author
   */
  static async createAuthor(authorCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${AuthorService.BASE_URL}`, authorCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthorService.createAuthor");
      throw err;
    }
  }

  /**
   * Update an existing author
   */
  static async updateAuthor(id, authorUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${AuthorService.BASE_URL}/${id}`, authorUpdateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthorService.updateAuthor");
      throw err;
    }
  }

  /**
   * Soft delete an author (marks as deleted but doesn't remove from database)
   */
  static async softDeleteAuthor(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${AuthorService.BASE_URL}/${id}/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthorService.softDeleteAuthor");
      throw err;
    }
  }
}

export default AuthorService;
