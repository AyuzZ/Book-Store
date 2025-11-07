import { Navigate } from "react-router-dom";

// Base private route that checks if user is authenticated
export const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Role-specific routes
export const UserRoute = ({ children }) => {
  const role = localStorage.getItem("role");

  if (role !== "User") {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export const StaffRoute = ({ children }) => {
  const role = localStorage.getItem("role");

  if (role !== "Admin") {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export const AdminRoute = ({ children }) => {
  const role = localStorage.getItem("role");

  if (role !== "SuperAdmin") {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// If the page can be accessed by multiple roles
export const RoleBasedRoute = ({ children, allowedRoles }) => {
  const role = localStorage.getItem("role");

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};
