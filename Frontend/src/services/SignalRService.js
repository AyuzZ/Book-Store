import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

class SignalRService {
  constructor() {
    this.connection = null;
    this.connectionPromise = null;
  }

  // Initialize the connection
  async initializeConnection(token) {
    if (this.connection) {
      return this.connection;
    }

    // Create a new connection
    this.connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_URL}/orderNotificationHub`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    // Set up handlers
    this.connection.onclose(() => {
      console.log("SignalR connection closed");
      this.connection = null;
    });

    // Start the connection
    this.connectionPromise = this.connection
      .start()
      .then(() => {
        console.log("SignalR Connected");
        return this.connection;
      })
      .catch((err) => {
        console.error("SignalR Connection Error: ", err);
        this.connection = null;
        throw err;
      });

    return this.connectionPromise;
  }

  // Register the user with their ID
  async registerUser(userId) {
    if (!this.connection) {
      throw new Error("SignalR connection not initialized");
    }

    try {
      await this.connection.invoke("RegisterConnection", userId.toString());
      console.log("User registered with SignalR");
    } catch (err) {
      console.error("Error registering user with SignalR: ", err);
      throw err;
    }
  }

  // Subscribe to order completed events
  onOrderCompleted(callback) {
    if (!this.connection) {
      throw new Error("SignalR connection not initialized");
    }

    this.connection.on("OrderCompleted", (notification) => {
      console.log("Order completed notification received:", notification);
      callback(notification);
    });
  }

  // Close the connection when needed (e.g., on logout)
  async stopConnection() {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
      console.log("SignalR connection stopped");
    }
  }
}

// Create a singleton instance
const signalRService = new SignalRService();
export default signalRService;
