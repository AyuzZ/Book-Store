import axios from "axios";

class PublicationService {
  static BASE_URL = "https://localhost:7005/api/Publication";

  /**
   * Get all publications including soft-deleted ones
   */
  static async getAllPublications() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${PublicationService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in PublicationService.getAllPublications");
      throw err;
    }
  }

  /**
   * Get only active (non-deleted) publications
   */
  static async getActivePublications() {
    try {
      const response = await axios.get(`${PublicationService.BASE_URL}/active`);
      return response;
    } catch (err) {
      console.log("error in PublicationService.getActivePublications");
      throw err;
    }
  }

  /**
   * Get a specific publication by ID
   */
  static async getPublicationById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${PublicationService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in PublicationService.getPublicationById");
      throw err;
    }
  }

  /**
   * Create a new publication
   */
  static async createPublication(publicationCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${PublicationService.BASE_URL}`, publicationCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in PublicationService.createPublication");
      throw err;
    }
  }

  /**
   * Update an existing publication
   */
  static async updatePublication(id, publicationUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(
        `${PublicationService.BASE_URL}/${id}`,
        publicationUpdateDTO,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return response;
    } catch (err) {
      console.log("error in PublicationService.updatePublication");
      throw err;
    }
  }

  /**
   * Soft delete a publication (marks as deleted but doesn't remove from database)
   */
  static async softDeletePublication(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${PublicationService.BASE_URL}/${id}/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in PublicationService.softDeletePublication");
      throw err;
    }
  }
}

export default PublicationService;
