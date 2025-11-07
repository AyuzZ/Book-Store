import axios from "axios";

class CartService {
  static BASE_URL = "https://localhost:7005/api/CartItem";

  static getToken() {
    return localStorage.getItem("token");
  }

  static async addToCart(cartItemDto) {
    try {
      const response = await axios.post(`${CartService.BASE_URL}/add-to-cart`, cartItemDto, {
        headers: { Authorization: `Bearer ${CartService.getToken()}` },
      });
      return response;
    } catch (err) {
      console.error("Error in CartService.addToCart", err);
      throw err;
    }
  }

  static async getUsersCart(userId) {
    try {
      const response = await axios.get(`${CartService.BASE_URL}/get-users-cart/${userId}`, {
        headers: { Authorization: `Bearer ${CartService.getToken()}` },
      });
      return response;
    } catch (err) {
      console.error("Error in CartService.getUsersCart", err);
      throw err;
    }
  }

  static async getCartItemByBookAndUser(userId, bookId) {
    try {
      const response = await axios.get(`${CartService.BASE_URL}/get-cart-item-by-book-and-user`, {
        headers: { Authorization: `Bearer ${CartService.getToken()}` },
        params: { userId, bookId },
      });
      return response;
    } catch (err) {
      console.error("Error in CartService.getCartItemByBookAndUser", err);
      throw err;
    }
  }

  static async getCartItemById(cartItemId) {
    try {
      const response = await axios.get(`${CartService.BASE_URL}/get-cart-item/${cartItemId}`, {
        headers: { Authorization: `Bearer ${CartService.getToken()}` },
      });
      return response;
    } catch (err) {
      console.error("Error in CartService.getCartItemById", err);
      throw err;
    }
  }

  static async updateCartItem(cartItemId, quantity) {
    try {
      const response = await axios.put(
        `${CartService.BASE_URL}/update-cart-item/${cartItemId}?quantity=${quantity}`,
        {},
        {
          headers: { Authorization: `Bearer ${CartService.getToken()}` },
        }
      );
      return response;
    } catch (err) {
      console.error("Error in CartService.updateCartItem", err);
      throw err;
    }
  }

  static async removeCartItem(cartItemId) {
    try {
      const response = await axios.delete(
        `${CartService.BASE_URL}/remove-cart-item/${cartItemId}`,
        {
          headers: { Authorization: `Bearer ${CartService.getToken()}` },
        }
      );
      return response;
    } catch (err) {
      console.error("Error in CartService.removeCartItem", err);
      throw err;
    }
  }

  static async clearUsersCart(userId) {
    try {
      const response = await axios.delete(`${CartService.BASE_URL}/clear-users-cart/${userId}`, {
        headers: { Authorization: `Bearer ${CartService.getToken()}` },
      });
      return response;
    } catch (err) {
      console.error("Error in CartService.clearUsersCart", err);
      throw err;
    }
  }
}

export default CartService;
