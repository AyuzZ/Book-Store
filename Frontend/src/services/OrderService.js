import axios from "axios";

class OrderService {
  static BASE_URL = "https://localhost:7005/api/Order";

  static getAuthHeaders() {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  }

  static async placeOrder(orderDto) {
    try {
      const response = await axios.post(`${this.BASE_URL}/place-order`, orderDto, {
        headers: this.getAuthHeaders(),
      });
      return response;
    } catch (err) {
      console.log("error in OrderService.placeOrder");
      throw err;
    }
  }

  static async cancelOrder(orderId, userId) {
    try {
      const response = await axios.put(
        `${this.BASE_URL}/cancel-order/${orderId}?userId=${userId}`,
        {},
        { headers: this.getAuthHeaders() }
      );
      return response;
    } catch (err) {
      console.log("error in OrderService.cancelOrder");
      throw err;
    }
  }

  static async completeOrder(claimCode, userId) {
    try {
      const response = await axios.put(
        `${this.BASE_URL}/complete-order/claimCode/${claimCode}?userId=${userId}`,
        {},
        { headers: this.getAuthHeaders() }
      );
      return response;
    } catch (err) {
      console.log("error in OrderService.completeOrder");
      throw err;
    }
  }

  static async getOrderById(orderId, userId) {
    try {
      const response = await axios.get(`${this.BASE_URL}/get-order/${orderId}?userId=${userId}`, {
        headers: this.getAuthHeaders(),
      });
      return response;
    } catch (err) {
      console.log("error in OrderService.getOrderById");
      throw err;
    }
  }

  static async getAllOrders(filterType = "All") {
    try {
      const response = await axios.get(`${this.BASE_URL}/all?filterType=${filterType}`, {
        headers: this.getAuthHeaders(),
      });
      return response;
    } catch (err) {
      console.log("error in OrderService.getAllOrders");
      throw err;
    }
  }

  static async getUserOrders(userId, filterType = "All") {
    try {
      const response = await axios.get(
        `${this.BASE_URL}/my-orders/${userId}?filterType=${filterType}`,
        { headers: this.getAuthHeaders() }
      );
      return response;
    } catch (err) {
      console.log("error in OrderService.getUserOrders");
      throw err;
    }
  }
}

export default OrderService;
