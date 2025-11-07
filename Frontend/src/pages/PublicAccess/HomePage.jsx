import React, { useState, useEffect } from "react";
import BookService from "@/services/BookService";
import BookmarkService from "@/services/BookmarkService";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  Filter,
  Info,
  ShoppingCart,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import _ from "lodash";

const HomePage = () => {
  // State management
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    pageSize: 8,
    pageNumber: 1,
  });
  const [bookmarkLoading, setBookmarkLoading] = useState({});
  const [bookmarkedBooks, setBookmarkedBooks] = useState(new Set());

  const { user } = useAuth();

  // Query parameters state
  const [queryParams, setQueryParams] = useState({
    pageNumber: 1,
    pageSize: 8,
    authorIds: [],
    publicationIds: [],
    genreIds: [],
    availability: "",
    language: "",
    format: "",
    minPrice: null,
    maxPrice: null,
    rating: null,
    searchTerm: "",
    sortBy: "Title",
    sortAscending: true,
    bestSellers: false,
    awardWinners: false,
    newReleases: false,
    newArrivals: false,
    comingSoon: false,
  });

  // Filter options (would typically come from API)
  const languages = ["English", "Japanese", "Nepalese"];
  const formats = ["Hardcover", "Paperback", "eBook", "Audiobook"];
  const availabilities = ["In Stock", "Out of Stock", "Pre-order"];
  const sortOptions = [
    { value: "Title", label: "Title" },
    { value: "Price", label: "Price" },
    { value: "PublishedDate", label: "Publication Date" },
    { value: "AverageRating", label: "Rating" },
    { value: "SoldCount", label: "Popularity" },
  ];

  // Fetch books when queryParams change
  useEffect(() => {
    fetchBooks();
  }, [queryParams]);

  // Fetch bookmarked books when user is logged in
  useEffect(() => {
    if (user && user.token) {
      fetchBookmarkedBooks();
    }
  }, [user]);

  // Debounced search handler
  const debouncedSearch = _.debounce((value) => {
    setQueryParams((prev) => ({ ...prev, searchTerm: value, pageNumber: 1 }));
  }, 500);

  // Handle search input change
  const handleSearchChange = (e) => {
    const { value } = e.target;
    // Update input value immediately
    e.persist();
    // Debounce the actual search
    debouncedSearch(value);
  };

  // Fetch books from API
  const fetchBooks = async () => {
    setLoading(true);
    try {
      // Convert queryParams to URL parameters
      const params = new URLSearchParams();

      // Add all non-null and non-empty array parameters
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (Array.isArray(value)) {
            if (value.length > 0) {
              value.forEach((item) => params.append(`${key}`, item));
            }
          } else if (typeof value === "boolean") {
            params.append(key, value.toString());
          } else if (value !== "") {
            params.append(key, value.toString());
          }
        }
      });

      // Use BookService to get paginated books
      const response = await BookService.getPaginatedBooks(params);

      // Update state with the response data
      setBooks(response.data.data);
      setPagination({
        total: response.data.total,
        pageSize: response.data.pageSize,
        pageNumber: response.data.pageNumber,
      });
      setError(null);
    } catch (err) {
      setError("Failed to fetch books. Please try again later.");
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch bookmarked books for the user
  const fetchBookmarkedBooks = async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      const response = await BookmarkService.getUserBookmarks(userId);
      const bookmarkedSet = new Set();

      if (response.data && Array.isArray(response.data)) {
        response.data.forEach((bookmark) => {
          if (bookmark.book && bookmark.book.bookId) {
            bookmarkedSet.add(bookmark.book.bookId);
          }
        });
      }

      setBookmarkedBooks(bookmarkedSet);
    } catch (error) {
      console.error("Error fetching bookmarked books:", error);
    }
  };

  // Handle bookmark toggle
  const handleBookmarkToggle = async (bookId) => {
    if (!user || !user.token) return;

    const userId = localStorage.getItem("userId");
    if (!userId) return;

    setBookmarkLoading((prev) => ({ ...prev, [bookId]: true }));

    try {
      if (bookmarkedBooks.has(bookId)) {
        // Remove bookmark
        // First, find the bookmark ID
        const bookmarks = await BookmarkService.getUserBookmarks(userId);
        const bookmarkToRemove = bookmarks.data.find(
          (bookmark) => bookmark.book && bookmark.book.bookId === bookId
        );

        if (bookmarkToRemove) {
          await BookmarkService.removeBookmark(bookmarkToRemove.bookmarkId);
          setBookmarkedBooks((prev) => {
            const newSet = new Set(prev);
            newSet.delete(bookId);
            return newSet;
          });
        }
      } else {
        // Add bookmark
        await BookmarkService.addToBookmark(parseInt(userId), bookId);
        setBookmarkedBooks((prev) => new Set(prev).add(bookId));
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      // You might want to show an error message to the user here
    } finally {
      setBookmarkLoading((prev) => ({ ...prev, [bookId]: false }));
    }
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= Math.ceil(pagination.total / pagination.pageSize)) {
      setQueryParams((prev) => ({ ...prev, pageNumber: newPage }));
    }
  };

  // Handle tab click
  const handleTabClick = (tabName) => {
    const newQueryParams = {
      ...queryParams,
      bestSellers: false,
      awardWinners: false,
      newReleases: false,
      newArrivals: false,
      comingSoon: false,
      pageNumber: 1,
    };

    newQueryParams[tabName] = true;
    setQueryParams(newQueryParams);
  };

  // Handle sort change
  const handleSortChange = (e) => {
    setQueryParams((prev) => ({
      ...prev,
      sortBy: e.target.value,
      pageNumber: 1,
    }));
  };

  // Toggle sort direction
  const toggleSortDirection = () => {
    setQueryParams((prev) => ({
      ...prev,
      sortAscending: !prev.sortAscending,
      pageNumber: 1,
    }));
  };

  // Handle filter change
  const handleFilterChange = (filterType, value) => {
    setQueryParams((prev) => ({
      ...prev,
      [filterType]: value,
      pageNumber: 1,
    }));
  };

  // Handle price range change
  const handlePriceRangeChange = (min, max) => {
    setQueryParams((prev) => ({
      ...prev,
      minPrice: min || null,
      maxPrice: max || null,
      pageNumber: 1,
    }));
  };

  // Handle rating filter change
  const handleRatingChange = (rating) => {
    setQueryParams((prev) => ({
      ...prev,
      rating: rating,
      pageNumber: 1,
    }));
  };

  // Reset all filters
  const resetFilters = () => {
    setQueryParams({
      pageNumber: 1,
      pageSize: 8,
      authorIds: [],
      publicationIds: [],
      genreIds: [],
      availability: "",
      language: "",
      format: "",
      minPrice: null,
      maxPrice: null,
      rating: null,
      searchTerm: "",
      sortBy: "Title",
      sortAscending: true,
      bestSellers: false,
      awardWinners: false,
      newReleases: false,
      newArrivals: false,
      comingSoon: false,
    });
  };

  // Render book card
  const renderBookCard = (book) => {
    const isBookmarked = bookmarkedBooks.has(book.bookId);
    const isBookmarkLoading = bookmarkLoading[book.bookId];

    return (
      <div
        key={book.bookId}
        className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col h-full transition-transform duration-300 hover:scale-105"
      >
        <div className="relative pt-[75%] w-full bg-gray-200">
          <img
            src={book.imageUrl || "/api/placeholder/200/300"}
            alt={book.title}
            className="absolute top-0 left-0 w-full h-full object-cover"
          />
          {/* Bookmark button - only show if user is logged in */}
          {user && user.token && (
            <button
              onClick={() => handleBookmarkToggle(book.bookId)}
              disabled={isBookmarkLoading}
              className={`absolute top-2 right-2 p-2 rounded-full shadow-md transition-all ${
                isBookmarked
                  ? "bg-[#7b7fdd] text-white hover:bg-[#6a6dca]"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              } ${isBookmarkLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isBookmarkLoading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : isBookmarked ? (
                <BookmarkCheck className="w-4 h-4" fill="currentColor" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        <div className="p-4 flex-grow flex flex-col">
          <div className="flex items-center mb-2">
            <div className="flex items-center text-yellow-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4"
                  fill={i < Math.floor(book.averageRating) ? "currentColor" : "none"}
                />
              ))}
            </div>
            <span className="text-xs text-gray-600 ml-1">({book.ratingCount})</span>
          </div>
          <Link
            to={`/bookDetails/${book.bookId}`}
            className="text-xl font-semibold text-blue-600 hover:underline"
          >
            {book.title}
          </Link>
          <p className="text-sm text-gray-600 mb-2">
            {book.authors.map((author) => author.name).join(", ")}
          </p>
          <p className="text-gray-500 text-xs mb-2">
            {book.format} • {book.language}
          </p>
          <p className="mt-auto font-bold text-[#7b7fdd]">Rs {book.price.toFixed(2)}</p>
        </div>
      </div>
    );
  };

  // Get current tab
  const getCurrentTab = () => {
    if (queryParams.bestSellers) return "bestSellers";
    if (queryParams.awardWinners) return "awardWinners";
    if (queryParams.newReleases) return "newReleases";
    if (queryParams.newArrivals) return "newArrivals";
    if (queryParams.comingSoon) return "comingSoon";
    return null;
  };

  // Active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (queryParams.authorIds?.length > 0) count++;
    if (queryParams.publicationIds?.length > 0) count++;
    if (queryParams.genreIds?.length > 0) count++;
    if (queryParams.availability) count++;
    if (queryParams.language) count++;
    if (queryParams.format) count++;
    if (queryParams.minPrice || queryParams.maxPrice) count++;
    if (queryParams.rating) count++;
    return count;
  };

  return (
    <div className="min-h-screen bg-[#c8d6f5] px-4 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#7b7fdd] to-[#6a6dca] text-white rounded-lg p-8 mb-8 shadow-sm max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Discover Your Next Favorite Book</h1>
        <p className="text-lg mb-6">Explore thousands of titles across all genres.</p>
        <div className="relative">
          <input
            type="text"
            placeholder="Search by title, author, ISBN..."
            className="w-full p-4 pr-12 rounded-lg text-gray-900 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#7b7fdd] shadow-sm"
            onChange={handleSearchChange}
            defaultValue={queryParams.searchTerm}
          />
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-6 overflow-x-auto pb-3">
            <button
              onClick={() => resetFilters()}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === null
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              All Books
            </button>
            <button
              onClick={() => handleTabClick("bestSellers")}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === "bestSellers"
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Best Sellers
            </button>
            <button
              onClick={() => handleTabClick("newReleases")}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === "newReleases"
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              New Releases
            </button>
            <button
              onClick={() => handleTabClick("awardWinners")}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === "awardWinners"
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Award Winners
            </button>
            <button
              onClick={() => handleTabClick("comingSoon")}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === "comingSoon"
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Coming Soon
            </button>
            <button
              onClick={() => handleTabClick("newArrivals")}
              className={`pb-3 font-medium text-sm ${
                getCurrentTab() === "newArrivals"
                  ? "border-b-2 border-[#7b7fdd] text-[#7b7fdd]"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              New Arrivals
            </button>
          </nav>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-gray-800 flex items-center">
                  <Filter className="w-4 h-4 mr-2" /> Filters
                  {getActiveFilterCount() > 0 && (
                    <span className="ml-2 bg-[#7b7fdd] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {getActiveFilterCount()}
                    </span>
                  )}
                </h2>
                {getActiveFilterCount() > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-xs text-[#7b7fdd] hover:text-[#6a6dca]"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Price Range */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-700 mb-2">Price Range</h3>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    className="w-full p-2 border rounded text-sm text-gray-500"
                    value={queryParams.minPrice || ""}
                    onChange={(e) => handlePriceRangeChange(e.target.value, queryParams.maxPrice)}
                  />
                  <span className="text-gray-500">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    className="w-full p-2 border rounded text-sm text-gray-500"
                    value={queryParams.maxPrice || ""}
                    onChange={(e) => handlePriceRangeChange(queryParams.minPrice, e.target.value)}
                  />
                </div>
              </div>

              {/* Rating */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-700 mb-2">Rating</h3>
                <div className="flex flex-col space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <button
                      key={rating}
                      onClick={() =>
                        handleRatingChange(queryParams.rating === rating ? null : rating)
                      }
                      className={`flex items-center text-sm p-1 rounded ${
                        queryParams.rating === rating ? "bg-[#f0f1ff]" : "hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex text-yellow-500">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4"
                            fill={i < rating ? "currentColor" : "none"}
                          />
                        ))}
                      </div>
                      <span className="ml-1 text-gray-600">& Up</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Format */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-700 mb-2">Format</h3>
                <div className="space-y-2">
                  {formats.map((format) => (
                    <div key={format} className="flex items-center">
                      <input
                        type="radio"
                        id={`format-${format}`}
                        name="format"
                        checked={queryParams.format === format}
                        onChange={() => handleFilterChange("format", format)}
                        className="mr-2"
                      />
                      <label htmlFor={`format-${format}`} className="text-sm text-gray-700">
                        {format}
                      </label>
                    </div>
                  ))}
                  {queryParams.format && (
                    <button
                      onClick={() => handleFilterChange("format", "")}
                      className="text-xs text-[#7b7fdd] hover:text-[#6a6dca] mt-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Availability */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-700 mb-2">Availability</h3>
                <div className="space-y-2">
                  {availabilities.map((availability) => (
                    <div key={availability} className="flex items-center">
                      <input
                        type="radio"
                        id={`availability-${availability}`}
                        name="availability"
                        checked={queryParams.availability === availability}
                        onChange={() => handleFilterChange("availability", availability)}
                        className="mr-2"
                      />
                      <label
                        htmlFor={`availability-${availability}`}
                        className="text-sm text-gray-700"
                      >
                        {availability}
                      </label>
                    </div>
                  ))}
                  {queryParams.availability && (
                    <button
                      onClick={() => handleFilterChange("availability", "")}
                      className="text-xs text-[#7b7fdd] hover:text-[#6a6dca] mt-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Language */}
              <div className="mb-4">
                <h3 className="font-medium text-gray-700 mb-2">Language</h3>
                <select
                  className="w-full p-2 border rounded text-sm text-gray-500"
                  value={queryParams.language}
                  onChange={(e) => handleFilterChange("language", e.target.value)}
                >
                  <option value="">All Languages</option>
                  {languages.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-grow">
            {/* Sort and Result Count */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-4 flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Showing <span className="font-medium">{books.length}</span> of{" "}
                <span className="font-medium">{pagination.total}</span> books
              </div>
              <div className="flex items-center space-x-2">
                <label htmlFor="sort" className="text-sm text-gray-600">
                  Sort by:
                </label>
                <select
                  id="sort"
                  className="border rounded p-1 text-sm text-gray-500"
                  value={queryParams.sortBy}
                  onChange={handleSortChange}
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={toggleSortDirection}
                  className="p-1 border rounded hover:bg-gray-100"
                  title={queryParams.sortAscending ? "Ascending" : "Descending"}
                >
                  {queryParams.sortAscending ? "↑" : "↓"}
                </button>
              </div>
            </div>

            {/* Books Grid */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#7b7fdd]"></div>
              </div>
            ) : error ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
                <span className="block sm:inline">{error}</span>
              </div>
            ) : books.length === 0 ? (
              <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
                <p className="text-gray-500 mb-4">
                  Try adjusting your search or filter to find what you're looking for.
                </p>
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#7b7fdd] hover:bg-[#6a6dca] shadow-sm"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {books.map((book) => renderBookCard(book))}
              </div>
            )}

            {/* Pagination */}
            {!loading && books.length > 0 && (
              <div className="mt-6 flex items-center justify-center">
                <div className="flex space-x-1">
                  <button
                    className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                    onClick={() => handlePageChange(pagination.pageNumber - 1)}
                    disabled={pagination.pageNumber === 1}
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-500" />
                  </button>

                  {[...Array(Math.min(5, Math.ceil(pagination.total / pagination.pageSize)))].map(
                    (_, i) => {
                      // Logic to show pages surrounding the current page
                      let pageToShow;
                      const totalPages = Math.ceil(pagination.total / pagination.pageSize);

                      if (totalPages <= 5) {
                        pageToShow = i + 1;
                      } else if (pagination.pageNumber <= 3) {
                        pageToShow = i + 1;
                      } else if (pagination.pageNumber >= totalPages - 2) {
                        pageToShow = totalPages - 4 + i;
                      } else {
                        pageToShow = pagination.pageNumber - 2 + i;
                      }

                      return (
                        <button
                          key={i}
                          className={`w-10 h-10 rounded flex items-center justify-center ${
                            pagination.pageNumber === pageToShow
                              ? "bg-[#7b7fdd] text-white"
                              : "hover:bg-[#f0f1ff] text-gray-700"
                          }`}
                          onClick={() => handlePageChange(pageToShow)}
                        >
                          {pageToShow}
                        </button>
                      );
                    }
                  )}

                  <button
                    className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                    onClick={() => handlePageChange(pagination.pageNumber + 1)}
                    disabled={
                      pagination.pageNumber === Math.ceil(pagination.total / pagination.pageSize)
                    }
                  >
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
