import React, { Component } from "react";
import ErrorPage from "@/pages/error/ErrorPage";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          errorCode={500}
          errorMessage={this.state.error?.message || "Something went wrong"}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
