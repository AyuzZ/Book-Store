import React, { useState, useEffect } from "react";
import OrderService from "@/services/OrderService";
import { useAuth } from "@/contexts/AuthContext";
import { Trash2, RefreshCw, Package, AlertCircle, ShoppingBag } from "lucide-react";

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelLoading, setCancelLoading] = useState({});

  const { user } = useAuth();

  // Fetch orders when component mounts
  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch orders from API
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setLoading(false);
        return;
      }

      const response = await OrderService.getUserOrders(userId);
      console.log("API response:", response.data);
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching orders:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to load orders. Please try again later.";
      setError(errorMessage);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle canceling an order
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    setCancelLoading((prev) => ({ ...prev, [orderId]: true }));

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setCancelLoading((prev) => ({ ...prev, [orderId]: false }));
        return;
      }

      await OrderService.cancelOrder(orderId, userId);
      fetchOrders(); // Refresh orders after cancellation
    } catch (err) {
      console.error("Error canceling order:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to cancel order. Please try again.";
      setError(errorMessage);
    } finally {
      setCancelLoading((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  // Format date to be more readable
  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get status color based on order status
  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "text-green-600 bg-green-100";
      case "pending":
        return "text-amber-600 bg-amber-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      case "processing":
        return "text-blue-600 bg-blue-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  // Render empty state
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-8 text-center">
      <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
      <h3 className="text-xl font-medium text-gray-900 mb-2">No orders yet</h3>
      <p className="text-gray-500 mb-4">
        You haven't placed any orders yet. Browse our collection and start shopping.
      </p>
      <a
        href="/"
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
      >
        Browse Books
      </a>
    </div>
  );

  // Render each order item
  const renderOrderItem = (order) => {
    const isCanceling = cancelLoading[order.orderId];
    const statusClass = getStatusColor(order.orderStatus);

    return (
      <div key={order.orderId} className="flex flex-col bg-white rounded-lg shadow-sm p-4 mb-4">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#7b7fdd]" />
              <h3 className="font-bold text-gray-800">Order #{order.orderId}</h3>
            </div>
            <p className="text-sm text-gray-600">Placed on {formatDate(order.orderDate)}</p>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass}`}>
              {order.orderStatus}
            </span>

            {order.orderStatus.toLowerCase() === "pending" && (
              <button
                onClick={() => handleCancelOrder(order.orderId)}
                disabled={isCanceling}
                className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
              >
                {isCanceling ? (
                  <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-1" />
                )}
                Cancel Order
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Claim Code</p>
              <p className="font-mono font-medium">{order.claimCode}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Amount</p>
              <p className="font-bold text-[#7b7fdd]">Rs {order.finalTotal.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!user || !user.token) {
    return (
      <div className="min-h-screen bg-[#c8d6f5] px-4 py-8">
        <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm text-center">
          <AlertCircle className="w-12 h-12 text-[#7b7fdd] mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Sign in to view your orders</h2>
          <p className="text-gray-600 mb-4">
            You need to be signed in to view and manage your orders.
          </p>
          <a
            href="/login"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#c8d6f5] px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#7b7fdd]"></div>
          </div>
        ) : orders.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="space-y-4">{orders.map(renderOrderItem)}</div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
