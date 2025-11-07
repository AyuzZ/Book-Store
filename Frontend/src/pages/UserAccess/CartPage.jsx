import React, { useState, useEffect } from "react";
import CartService from "@/services/CartService";
import OrderService from "@/services/OrderService";
import { useAuth } from "@/contexts/AuthContext";
import { Trash2, RefreshCw, ShoppingCart, AlertCircle, BookOpen } from "lucide-react";

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removeLoading, setRemoveLoading] = useState({});
  const [clearLoading, setClearLoading] = useState(false);
  const [placeOrderLoading, setPlaceOrderLoading] = useState(false);

  const { user } = useAuth();

  // Fetch cart when component mounts
  useEffect(() => {
    fetchCart();
  }, []);

  // Fetch cart from API
  const fetchCart = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setLoading(false);
        return;
      }

      const response = await CartService.getUsersCart(userId);
      console.log("API response:", response.data);
      setCart(response.data);
    } catch (err) {
      console.error("Error fetching cart:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to load cart. Please try again later.";
      setError(errorMessage);
      setCart(null);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a cart item
  const removeCartItem = async (cartItemId) => {
    setRemoveLoading((prev) => ({ ...prev, [cartItemId]: true }));

    try {
      await CartService.removeCartItem(cartItemId);
      // Update local state without refetching
      setCart((prevCart) => {
        const updatedItems = prevCart.cartItems.filter((item) => item.cartItemID !== cartItemId);
        const updatedTotal = updatedItems.reduce(
          (sum, item) =>
            sum + (item.discountedPercentage > 0 ? item.discountedLineTotal : item.lineTotal),
          0
        );
        return {
          ...prevCart,
          cartItems: updatedItems,
          totalAmount: updatedTotal,
        };
      });
    } catch (err) {
      console.error("Error removing cart item:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to remove item. Please try again.";
      setError(errorMessage);
    } finally {
      setRemoveLoading((prev) => ({ ...prev, [cartItemId]: false }));
    }
  };

  // Handle clearing all cart items
  const removeAllCartItems = async () => {
    if (!window.confirm("Are you sure you want to clear all items in your cart?")) {
      return;
    }

    setClearLoading(true);

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setClearLoading(false);
        return;
      }

      await CartService.clearUsersCart(userId);
      setCart((prevCart) => ({ ...prevCart, cartItems: [], totalAmount: 0 }));
    } catch (err) {
      console.error("Error clearing cart:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to clear cart. Please try again.";
      setError(errorMessage);
    } finally {
      setClearLoading(false);
    }
  };

  // Handle placing an order
  const placeOrder = async () => {
    setPlaceOrderLoading(true);

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setPlaceOrderLoading(false);
        return;
      }

      const orderRequest = {
        userId: Number(userId),
        cartItems: cart.cartItems,
        totalAmount: cart.totalAmount,
      };

      const response = await OrderService.placeOrder(orderRequest);
      console.log(response);

      // Clear cart after successful order
      await CartService.clearUsersCart(userId);
      setCart((prevCart) => ({ ...prevCart, cartItems: [], totalAmount: 0 }));

      // Show confirmation message
      alert(`Order placed successfully! ${response.data}`);
    } catch (err) {
      console.error("Error placing order:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to place order. Please try again.";
      setError(errorMessage);
    } finally {
      setPlaceOrderLoading(false);
    }
  };

  // Render empty cart state
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-8 text-center">
      <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
      <h3 className="text-xl font-medium text-gray-900 mb-2">Your cart is empty</h3>
      <p className="text-gray-500 mb-4">
        You haven't added any books to your cart yet. Browse our collection and start shopping.
      </p>
      <a
        href="/"
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
      >
        Browse Books
      </a>
    </div>
  );

  // Render each cart item
  const renderCartItem = (item) => {
    const isRemoving = removeLoading[item.cartItemID];

    return (
      <div
        key={item.cartItemID}
        className="flex flex-col sm:flex-row gap-4 bg-white rounded-lg shadow-sm p-4 mb-4"
      >
        <div className="sm:w-24 h-32 bg-gray-200 flex-shrink-0">
          {item.book?.imageUrl ? (
            <img
              src={item.book.imageUrl}
              alt={item.book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>

        <div className="flex-grow">
          <h3 className="font-bold text-gray-800">{item.book?.title || "Unknown Title"}</h3>
          <p className="text-sm text-gray-600 mb-2">Quantity: {item.quantity}</p>
          <p className="text-sm">Price: Rs. {item.lineTotal}</p>

          {item.discountedPercentage > 0 && (
            <div className="mt-1">
              <p className="text-xs text-gray-500 line-through">Rs. {item.lineTotal}</p>
              <p className="font-bold text-green-600">
                {item.discountedPercentage}% off — Rs. {item.discountedLineTotal}
              </p>
            </div>
          )}
        </div>

        <div className="flex sm:flex-col justify-end gap-2">
          <button
            onClick={() => removeCartItem(item.cartItemID)}
            disabled={isRemoving}
            className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
          >
            {isRemoving ? (
              <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 mr-1" />
            )}
            Remove
          </button>
        </div>
      </div>
    );
  };

  if (!user || !user.token) {
    return (
      <div className="min-h-screen bg-[#c8d6f5] px-4 py-8">
        <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm text-center">
          <AlertCircle className="w-12 h-12 text-[#7b7fdd] mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Sign in to view your cart</h2>
          <p className="text-gray-600 mb-4">
            You need to be signed in to view and manage your cart.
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
          <h1 className="text-2xl font-bold text-gray-800">My Cart</h1>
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
        ) : !cart || cart.cartItems.length === 0 ? (
          renderEmptyState()
        ) : (
          <div>
            <div className="space-y-4">{cart.cartItems.map(renderCartItem)}</div>

            {/* Total amount and action buttons */}
            <div className="bg-white rounded-lg shadow-sm p-4 mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Order Summary</h3>
                <p className="text-xl font-bold text-[#7b7fdd]">Total: Rs. {cart.totalAmount}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={removeAllCartItems}
                  disabled={clearLoading}
                  className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
                >
                  {clearLoading ? (
                    <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-1" />
                  )}
                  Remove All
                </button>

                <button
                  onClick={placeOrder}
                  disabled={placeOrderLoading}
                  className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm flex-grow"
                >
                  {placeOrderLoading && <RefreshCw className="w-4 h-4 mr-1 animate-spin" />}
                  Place Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
