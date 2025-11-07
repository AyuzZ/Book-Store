import React from "react";

const ErrorPage = ({ errorCode = 500, errorMessage = "Internal Server Error" }) => {
  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-orange-600 mb-4">{errorCode}</h1>
        <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 mb-6 rounded">
          <h2 className="text-2xl font-semibold mb-2">Something Went Wrong</h2>
          <p className="text-lg">{errorMessage}</p>
        </div>
        <p className="text-gray-600 mb-8">
          We're sorry for the inconvenience. Please try again later or contact support if the
          problem persists.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={handleGoBack}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-300"
          >
            Go Back
          </button>
          <a
            href="/"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-300"
          >
            Go to Home
          </a>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-300"
          >
            Refresh Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
