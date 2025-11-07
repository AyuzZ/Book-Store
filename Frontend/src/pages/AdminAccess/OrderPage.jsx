import React, { useState, useEffect } from "react";
import OrderService from "@/services/OrderService";
import { useAuth } from "@/contexts/AuthContext";
import { RefreshCw, Package, AlertCircle, ShoppingBag, CheckCircle, Users } from "lucide-react";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completeLoading, setCompleteLoading] = useState({});

  const { user } = useAuth();

  // Fetch orders when component mounts
  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch all orders from API
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await OrderService.getAllOrders();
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

  // Handle completing an order
  const handleCompleteOrder = async (claimCode, userId) => {
    if (!window.confirm("Are you sure you want to mark this order as completed?")) {
      return;
    }

    const orderToComplete = orders.find((order) => order.claimCode === claimCode);
    if (!orderToComplete) return;

    setCompleteLoading((prev) => ({ ...prev, [orderToComplete.orderId]: true }));

    try {
      await OrderService.completeOrder(claimCode, userId);
      fetchOrders(); // Refresh orders after completion
    } catch (err) {
      console.error("Error completing order:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to complete order. Please try again.";
      setError(errorMessage);
    } finally {
      setCompleteLoading((prev) => ({ ...prev, [orderToComplete.orderId]: false }));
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
      <h3 className="text-xl font-medium text-gray-900 mb-2">No orders in the system</h3>
      <p className="text-gray-500 mb-4">There are currently no orders in the system.</p>
    </div>
  );

  // Render each order item
  const renderOrderItem = (order) => {
    const isCompleting = completeLoading[order.orderId];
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
                onClick={() => handleCompleteOrder(order.claimCode, order.user?.userId)}
                disabled={isCompleting}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm rounded-md text-white bg-green-600 hover:bg-green-700 shadow-sm"
              >
                {isCompleting ? (
                  <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-1" />
                )}
                Complete Order
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4 text-gray-400" />
                <p className="text-sm text-gray-500">Customer</p>
              </div>
              <p className="font-medium text-gray-800">{order.user?.userName || "Unknown User"}</p>
              <p className="text-xs text-gray-500">Member ID: {order.user?.userId || "N/A"}</p>
            </div>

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

  return (
    <div className="min-h-screen bg-[#c8d6f5] px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">All Orders</h1>
          <button
            onClick={fetchOrders}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Refresh
          </button>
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

export default OrdersPage;
