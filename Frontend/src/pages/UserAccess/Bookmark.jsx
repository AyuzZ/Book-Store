import React, { useState, useEffect } from "react";
import BookmarkService from "@/services/BookmarkService";
import { useAuth } from "@/contexts/AuthContext";
import { Trash2, RefreshCw, BookOpen, AlertCircle } from "lucide-react";

const Bookmark = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState({});
  const [clearAllLoading, setClearAllLoading] = useState(false);

  const { user } = useAuth();

  // Fetch bookmarks when component mounts
  useEffect(() => {
    fetchBookmarks();
  }, []);

  // Debugging log for bookmarks state
  useEffect(() => {
    console.log("Current bookmarks state:", bookmarks);
  }, [bookmarks]);

  // Fetch bookmarks from API
  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setLoading(false);
        return;
      }

      const response = await BookmarkService.getUserBookmarks(userId);
      console.log("API response:", response.data);

      // Handle the nested structure from the API response
      if (response.data && response.data.bookmarks && Array.isArray(response.data.bookmarks)) {
        // API returns BookmarksResponseDTO with bookmarks property
        setBookmarks(response.data.bookmarks);
      } else if (response.data && Array.isArray(response.data)) {
        // API directly returns an array of bookmarks
        setBookmarks(response.data);
      } else {
        console.error("API response data is not in expected format:", response.data);
        setBookmarks([]);
        setError("Invalid bookmark data format received. Please try again.");
      }
    } catch (err) {
      console.error("Error fetching bookmarks:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to load bookmarks. Please try again later.";
      setError(errorMessage);
      setBookmarks([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a bookmark
  const handleRemoveBookmark = async (bookmarkId) => {
    setDeleteLoading((prev) => ({ ...prev, [bookmarkId]: true }));

    try {
      await BookmarkService.removeBookmark(bookmarkId);
      setBookmarks((prev) => prev.filter((bookmark) => bookmark.bookmarkId !== bookmarkId));
    } catch (err) {
      console.error("Error removing bookmark:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to remove bookmark. Please try again.";
      setError(errorMessage);
    } finally {
      setDeleteLoading((prev) => ({ ...prev, [bookmarkId]: false }));
    }
  };

  // Handle clearing all bookmarks
  const handleClearAllBookmarks = async () => {
    if (!window.confirm("Are you sure you want to clear all bookmarks?")) {
      return;
    }

    setClearAllLoading(true);

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User not authenticated");
        setClearAllLoading(false);
        return;
      }

      await BookmarkService.clearAllBookmarks(userId);
      setBookmarks([]);
    } catch (err) {
      console.error("Error clearing bookmarks:", err);
      const errorMessage =
        err.response?.data || err.message || "Failed to clear all bookmarks. Please try again.";
      setError(errorMessage);
    } finally {
      setClearAllLoading(false);
    }
  };

  // Render empty state
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-8 text-center">
      <BookOpen className="w-16 h-16 text-gray-300 mb-4" />
      <h3 className="text-xl font-medium text-gray-900 mb-2">No bookmarks yet</h3>
      <p className="text-gray-500 mb-4">
        You haven't bookmarked any books yet. Browse our collection and bookmark books you're
        interested in.
      </p>
      <a
        href="/"
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
      >
        Browse Books
      </a>
    </div>
  );

  // Render each bookmark item
  const renderBookmarkItem = (bookmark) => {
    const isDeleting = deleteLoading[bookmark.bookmarkId];

    return (
      <div
        key={bookmark.bookmarkId}
        className="flex flex-col sm:flex-row gap-4 bg-white rounded-lg shadow-sm p-4 mb-4"
      >
        <div className="sm:w-24 h-32 bg-gray-200 flex-shrink-0">
          {bookmark?.book?.imageUrl ? (
            <img
              src={bookmark.book.imageUrl}
              alt={bookmark.book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <BookOpen className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>

        <div className="flex-grow">
          <h3 className="font-bold text-gray-800">{bookmark?.book?.title || "Unknown Title"}</h3>
          <p className="text-sm text-gray-600 mb-2">
            {bookmark?.book?.authors?.map((author) => author.name).join(", ") || "Unknown Author"}
          </p>
          {bookmark?.book?.price !== undefined && (
            <p className="font-bold text-[#7b7fdd]">Rs {bookmark.book.price.toFixed(2)}</p>
          )}
        </div>

        <div className="flex sm:flex-col justify-end gap-2">
          <a
            href={`/bookDetails/${bookmark?.book?.bookId}`}
            className="inline-flex items-center px-3 py-1 border border-transparent text-sm rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
          >
            View
          </a>
          <button
            onClick={() => handleRemoveBookmark(bookmark.bookmarkId)}
            disabled={isDeleting}
            className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
          >
            {isDeleting ? (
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
          <h2 className="text-xl font-bold mb-2">Sign in to view your bookmarks</h2>
          <p className="text-gray-600 mb-4">
            You need to be signed in to view and manage your bookmarks.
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
          <h1 className="text-2xl font-bold text-gray-800">My Bookmarks</h1>
          {bookmarks.length > 0 && (
            <button
              onClick={handleClearAllBookmarks}
              disabled={clearAllLoading}
              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
            >
              {clearAllLoading ? (
                <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-1" />
              )}
              Clear All
            </button>
          )}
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
        ) : bookmarks.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="space-y-4">{bookmarks.map(renderBookmarkItem)}</div>
        )}
      </div>
    </div>
  );
};

export default Bookmark;
