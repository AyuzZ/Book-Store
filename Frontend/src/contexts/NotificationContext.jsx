import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import signalRService from "@/services/SignalRService";
import { toast } from "react-toastify";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  // Initialize SignalR connection when the user logs in
  useEffect(() => {
    let isMounted = true;

    const connectToSignalR = async () => {
      if (!user || !token) {
        // Disconnect if user logs out
        if (isConnected) {
          await signalRService.stopConnection();
          setIsConnected(false);
        }
        return;
      }

      try {
        // Initialize connection with the token
        await signalRService.initializeConnection(token);

        // Register the user's connection
        await signalRService.registerUser(user.id);

        if (isMounted) {
          setIsConnected(true);
        }
      } catch (error) {
        console.error("Failed to connect to SignalR:", error);
      }
    };

    connectToSignalR();

    return () => {
      isMounted = false;
    };
  }, [user, token]);

  // Set up event listeners for notifications
  useEffect(() => {
    if (!isConnected) return;

    // Listen for order completed notifications
    try {
      signalRService.onOrderCompleted((notification) => {
        // Add to notifications list
        setNotifications((prev) => [notification, ...prev]);

        // Show toast notification
        showOrderCompletionToast(notification);
      });
    } catch (error) {
      console.error("Error setting up SignalR event listeners:", error);
    }

    return () => {
      // Clean up would happen automatically when the connection is closed
    };
  }, [isConnected]);

  // Function to display toast notification
  const showOrderCompletionToast = (notification) => {
    const { message, orderId, books } = notification;

    // Create content for the toast
    const bookList = books
      .map((book) => `${book.title} by ${book.authors} (x${book.quantity})`)
      .join(", ");

    const content = (
      <div>
        <p>{message}</p>
        <p>Order #{orderId} has been completed successfully!</p>
        <p>
          <strong>Books:</strong> {bookList}
        </p>
      </div>
    );

    // Show the toast
    toast.success(content, {
      position: "bottom-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  // Values to expose through the context
  const contextValue = {
    notifications,
    isConnected,
    clearNotifications: () => setNotifications([]),
  };

  return (
    <NotificationContext.Provider value={contextValue}>{children}</NotificationContext.Provider>
  );
};

// Custom hook to use the notification context
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
};
