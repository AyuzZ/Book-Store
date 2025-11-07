import React from "react";

const NotFoundPage = () => {
  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-indigo-600 mb-4">404</h1>
        <div className="bg-indigo-100 border-l-4 border-indigo-500 text-indigo-700 p-4 mb-6 rounded">
          <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
          <p className="text-lg">The page you're looking for doesn't exist or has been moved.</p>
        </div>
        <p className="text-gray-600 mb-8">
          Please check the URL or navigate back to a page you know exists.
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
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
