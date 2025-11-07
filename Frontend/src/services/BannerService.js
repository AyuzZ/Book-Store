import axios from "axios";

class BannerService {
  static BASE_URL = "https://localhost:7005/api/Banner";

  /**
   * Get all banners
   */
  static async getAllBanners() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${BannerService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.getAllBanners");
      throw err;
    }
  }

  /**
   * Get only active banners (current date falls between start and end date)
   */
  static async getActiveBanners() {
    try {
      const response = await axios.get(`${BannerService.BASE_URL}/active`);
      return response;
    } catch (err) {
      console.log("error in BannerService.getActiveBanners");
      throw err;
    }
  }

  /**
   * Get inactive banners (current date is outside the start-end range)
   */
  static async getInactiveBanners() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${BannerService.BASE_URL}/inactive`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.getInactiveBanners");
      throw err;
    }
  }

  /**
   * Get newly released books banners
   */
  static async getNewlyReleasedBanners() {
    try {
      const response = await axios.get(`${BannerService.BASE_URL}/released`);
      return response;
    } catch (err) {
      console.log("error in BannerService.getNewlyReleasedBanners");
      throw err;
    }
  }

  /**
   * Get a specific banner by ID
   */
  static async getBannerById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${BannerService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.getBannerById");
      throw err;
    }
  }

  /**
   * Create a new banner
   */
  static async createBanner(bannerCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${BannerService.BASE_URL}`, bannerCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.createBanner");
      throw err;
    }
  }

  /**
   * Update an existing banner
   */
  static async updateBanner(id, bannerUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${BannerService.BASE_URL}/${id}`, bannerUpdateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.updateBanner");
      throw err;
    }
  }

  /**
   * Delete a banner
   */
  static async deleteBanner(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.delete(`${BannerService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in BannerService.deleteBanner");
      throw err;
    }
  }
}

export default BannerService;
