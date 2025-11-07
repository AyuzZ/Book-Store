import axios from "axios";

class AuthService {
  static BASE_URL = "https://localhost:7005/api/Auth";

  static async registerUser(newUserDTO) {
    try {
      const response = await axios.post(`${AuthService.BASE_URL}/register-user`, newUserDTO);
      return response;
    } catch (err) {
      console.log("error in AuthService.registerUser");
      throw err;
    }
  }

  static async loginUser(loginUserDTO) {
    try {
      const response = await axios.post(`${AuthService.BASE_URL}/login-user`, loginUserDTO);
      return response;
    } catch (err) {
      console.log("error in AuthService.loginUser");
      throw err;
    }
  }

  static async registerStaff(newStaffDTO) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.post(`${AuthService.BASE_URL}/register-staff`, newStaffDTO, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthService.registerStaff");
      throw err;
    }
  }

  static async getRoles() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${AuthService.BASE_URL}/get-all-roles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response;
    } catch (err) {
      console.log("error in AuthService.getRoles");
      throw err;
    }
  }
}

export default AuthService;
