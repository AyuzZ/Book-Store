import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState({
    isAuthenticated: false,
    role: null,
    token: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    // Check localStorage for existing authentication
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      setUser({
        isAuthenticated: true,
        role,
        token,
      });
    }
  }, []);

  const login = (userData) => {
    const { token, role } = userData;

    localStorage.setItem("token", token);
    localStorage.setItem("role", role);

    setUser({
      isAuthenticated: true,
      role,
      token,
    });

    // Redirect based on role
    if (role === "User") {
      navigate("/");
    } else if (role === "Admin") {
      navigate("/books");
    } else if (role === "SuperAdmin") {
      navigate("/books");
    } else {
      navigate("/");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");

    setUser({
      isAuthenticated: false,
      role: null,
      token: null,
    });

    navigate("/");
  };

  const hasRole = (roles) => {
    if (!user.isAuthenticated) return false;

    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    } else {
      return user.role === roles;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, hasRole }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
