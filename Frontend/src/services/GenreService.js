import axios from "axios";

class GenreService {
  static BASE_URL = "https://localhost:7005/api/Genre";

  /**
   * Get all genres including soft-deleted ones
   */
  static async getAllGenres() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${GenreService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in GenreService.getAllGenres");
      throw err;
    }
  }

  /**
   * Get only active (non-deleted) genres
   */
  static async getActiveGenres() {
    try {
      const response = await axios.get(`${GenreService.BASE_URL}/active`);
      return response;
    } catch (err) {
      console.log("error in GenreService.getActiveGenres");
      throw err;
    }
  }

  /**
   * Get a specific genre by ID
   */
  static async getGenreById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${GenreService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in GenreService.getGenreById");
      throw err;
    }
  }

  /**
   * Create a new genre
   */
  static async createGenre(genreCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${GenreService.BASE_URL}`, genreCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in GenreService.createGenre");
      throw err;
    }
  }

  /**
   * Update an existing genre
   */
  static async updateGenre(id, genreUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${GenreService.BASE_URL}/${id}`, genreUpdateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in GenreService.updateGenre");
      throw err;
    }
  }

  /**
   * Soft delete a genre (marks as deleted but doesn't remove from database)
   */
  static async softDeleteGenre(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${GenreService.BASE_URL}/${id}/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in GenreService.softDeleteGenre");
      throw err;
    }
  }
}

export default GenreService;
