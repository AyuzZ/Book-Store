import React from "react";
import { useNotifications } from "@/contexts/NotificationContext";

const OrderNotification = () => {
  const { notifications } = useNotifications();

  // If no notifications, don't render anything
  if (notifications.length === 0) {
    return null;
  }

  // Get the most recent notification
  const latestNotification = notifications[0];

  return (
    <div className="order-notification-container">
      {notifications.map((notification, index) => (
        <div
          key={`${notification.orderId}-${index}`}
          className="order-notification"
          style={{
            transform: `translateY(${index * 10}px)`,
            zIndex: notifications.length - index,
          }}
        >
          <div className="notification-header">
            <h4>Order Completed</h4>
            <button className="close-btn">&times;</button>
          </div>
          <div className="notification-body">
            <p>{notification.message}</p>
            <p>Order #{notification.orderId} has been completed successfully!</p>
            <h6>Books in your order:</h6>
            <ul className="book-list">
              {notification.books.map((book, i) => (
                <li key={`${book.bookId}-${i}`}>
                  {book.title} by {book.authors} (x{book.quantity})
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}

      <style jsx>{`
        .order-notification-container {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 1000;
        }

        .order-notification {
          width: 350px;
          background-color: white;
          border-radius: 8px;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
          margin-bottom: 10px;
          overflow: hidden;
          animation: slideIn 0.5s ease-out;
          border-left: 4px solid #28a745;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .notification-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: #f8f9fa;
          padding: 10px 15px;
          border-bottom: 1px solid #eee;
        }

        .notification-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #6c757d;
        }

        .notification-body {
          padding: 15px;
        }

        .notification-body p {
          margin: 5px 0;
        }

        .book-list {
          margin: 10px 0 0 0;
          padding-left: 20px;
        }

        .book-list li {
          margin-bottom: 5px;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default OrderNotification;
