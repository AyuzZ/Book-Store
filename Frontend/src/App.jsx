import { Routes, Route, BrowserRouter as Router, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import HomePage from "@/pages/PublicAccess/HomePage";
import Signup from "@/pages/Authentication/Signup";
import Login from "@/pages/Authentication/Login";
import UnauthorizedPage from "@/pages/error/UnauthorizedPage";
import ErrorPage from "@/pages/error/ErrorPage";
import BookDetails from "@/pages/PublicAccess/BookDetails";
import Bookmark from "@/pages/UserAccess/Bookmark";
import Books from "@/pages/AdminAccess/Books";
import GenresPage from "@/pages/AdminAccess/GenresPage";
import AuthorsPage from "@/pages/AdminAccess/AuthorsPage";
import PublicationsPage from "@/pages/AdminAccess/PublicationsPage";
import BannersPage from "@/pages/AdminAccess/BannersPage";
import Discounts from "@/pages/AdminAccess/Discounts";
import CreateStaff from "@/pages/SuperAdminAccess/CreateStaff";
import NotFoundPage from "@/pages/error/NotFoundPage";
import Navbar from "@/components/Navbar";
import OrderNotification from "@/components/OrderNotification";
import AddBookPage from "@/pages/AdminAccess/AddBookPage";
import MyOrdersPage from "@/pages/UserAccess/MyOrders";
import OrdersPage from "./pages/AdminAccess/OrderPage";
import CartPage from "@/pages/UserAccess/CartPage";

// Route protection components
const PublicRoute = ({ children }) => {
  return children;
};

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  if (!user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};

const UserRoute = ({ children }) => {
  return <RoleRoute allowedRoles={["User"]}>{children}</RoleRoute>;
};

const StaffRoute = ({ children }) => {
  return <RoleRoute allowedRoles={["SuperAdmin", "Admin"]}>{children}</RoleRoute>;
};

const AdminRoute = ({ children }) => {
  return <RoleRoute allowedRoles={["SuperAdmin"]}>{children}</RoleRoute>;
};

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <>
      <div className="App"></div>
      <Navbar />
      {isAuthenticated && <OrderNotification />}
      <div>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/bookDetails/:bookId" element={<BookDetails />} />

          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/error" element={<ErrorPage />} />

          {/* User Protected Routes */}
          <Route
            path="/bookmark"
            element={
              <PrivateRoute>
                <UserRoute>
                  <Bookmark />
                </UserRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/cart/:userId"
            element={
              <PrivateRoute>
                <UserRoute>
                  <CartPage />
                </UserRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/order"
            element={
              <PrivateRoute>
                <UserRoute>
                  <MyOrdersPage />
                </UserRoute>
              </PrivateRoute>
            }
          />

          {/* Admin (+ SuperAdmin) Protected Routes */}
          <Route
            path="/books"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <Books />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/addBooks"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <AddBookPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/allOrders"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <OrdersPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/genres"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <GenresPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/authors"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <AuthorsPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/publications"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <PublicationsPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/banners"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <BannersPage />
                </StaffRoute>
              </PrivateRoute>
            }
          />
          <Route
            path="/discounts"
            element={
              <PrivateRoute>
                <StaffRoute>
                  <Discounts />
                </StaffRoute>
              </PrivateRoute>
            }
          />

          {/* Super admin  */}
          <Route
            path="/createStaff"
            element={
              <PrivateRoute>
                <AdminRoute>
                  <CreateStaff />
                </AdminRoute>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
