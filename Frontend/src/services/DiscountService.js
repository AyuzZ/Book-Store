import axios from "axios";

class DiscountService {
  static BASE_URL = "https://localhost:7005/api/Discount";

  /**
   * Get all discounts (requires Admin or SuperAdmin role)
   */
  static async getAllDiscounts() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${DiscountService.BASE_URL}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.getAllDiscounts");
      throw err;
    }
  }

  /**
   * Get all active discounts (requires authentication)
   */
  static async getActiveDiscounts() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${DiscountService.BASE_URL}/active`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.getActiveDiscounts");
      throw err;
    }
  }

  /**
   * Get a specific discount by ID (requires authentication)
   */
  static async getDiscountById(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${DiscountService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.getDiscountById");
      throw err;
    }
  }

  /**
   * Get discount history for a specific book (requires Admin or SuperAdmin role)
   */
  static async getDiscountsHistoryByBookId(bookId) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${DiscountService.BASE_URL}/book/${bookId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.getDiscountsHistoryByBookId");
      throw err;
    }
  }

  /**
   * Create a new discount (requires Admin or SuperAdmin role)
   */
  static async createDiscount(discountCreateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${DiscountService.BASE_URL}`, discountCreateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.createDiscount");
      throw err;
    }
  }

  /**
   * Update an existing discount (requires Admin or SuperAdmin role)
   */
  static async updateDiscount(discountUpdateDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.put(`${DiscountService.BASE_URL}`, discountUpdateDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.updateDiscount");
      throw err;
    }
  }

  /**
   * Delete a discount by ID (requires Admin or SuperAdmin role)
   */
  static async deleteDiscount(id) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.delete(`${DiscountService.BASE_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in DiscountService.deleteDiscount");
      throw err;
    }
  }
}

export default DiscountService;