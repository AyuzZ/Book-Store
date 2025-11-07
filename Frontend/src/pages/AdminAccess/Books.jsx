import React, { useState, useEffect } from "react";
import BookService from "@/services/BookService";

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "bookId", direction: "ascending" });
  const [message, setMessage] = useState({ text: "", type: "" });

  // Fetch books on component mount
  useEffect(() => {
    fetchAllBooks();
  }, []);

  const fetchAllBooks = async () => {
    try {
      setLoading(true);
      const response = await BookService.getAllBooks();
      console.log("API Response:", response); // Debug log

      const booksData = Array.isArray(response?.data) ? response.data : [];
      setBooks(booksData);
      setLoading(false);
    } catch (error) {
      console.error("Error loading books:", error);
      handleError(error, "Failed to load books");
      setBooks([]); // Reset to empty array on error
      setLoading(false);
    }
  };

  const handleError = (error, defaultMessage) => {
    if (error.response) {
      setMessage({
        text: `${defaultMessage}: ${error.response.status} ${error.response.data}`,
        type: "error",
      });
    } else if (error.request) {
      setMessage({
        text: "Server not responding. Please check your connection.",
        type: "error",
      });
    } else {
      setMessage({
        text: `An error occurred: ${error.message}`,
        type: "error",
      });
    }
  };

  // Sorting function
  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortedBooks = () => {
    const sortedBooks = [...books];
    sortedBooks.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? 1 : -1;
      }
      return 0;
    });
    return sortedBooks;
  };

  // Filter books by search term
  const filteredBooks = getSortedBooks().filter((book) =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle book deletion
  const handleDeleteBook = async (bookId) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      try {
        await BookService.softDeleteBook(bookId);
        setMessage({ text: "Book deleted successfully", type: "success" });
        fetchAllBooks();
      } catch (error) {
        console.error("Error deleting book:", error);
        setMessage({ text: "Failed to delete book", type: "error" });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-6xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Books Management</h1>

        {/* Message Alert */}
        {message.text && (
          <div
            className={`p-4 mb-4 rounded shadow-sm ${
              message.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
            }`}
          >
            {message.text}
            <button className="float-right" onClick={() => setMessage({ text: "", type: "" })}>
              &times;
            </button>
          </div>
        )}

        {/* Search and Add Book Row */}
        <div className="flex justify-between mb-4">
          <div className="w-1/2">
            <input
              type="text"
              placeholder="Search books by title or ISBN..."
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Books Table */}
        {loading ? (
          <div className="text-center py-4 bg-white rounded shadow-sm">Loading books...</div>
        ) : (
          <div className="overflow-hidden rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("bookId")}
                  >
                    ID{" "}
                    {sortConfig.key === "bookId" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("title")}
                  >
                    Title{" "}
                    {sortConfig.key === "title" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th className="px-6 py-4 text-left font-normal text-lg">ISBN</th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("price")}
                  >
                    Price{" "}
                    {sortConfig.key === "price" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Stock</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Status</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredBooks.length > 0 ? (
                  filteredBooks.map((book) => (
                    <tr
                      key={book.bookId}
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{book.bookId}</td>
                      <td className="px-6 py-4 text-gray-500">{book.title}</td>
                      <td className="px-6 py-4 text-gray-500">{book.isbn}</td>
                      <td className="px-6 py-4 text-gray-500">Rs {book.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-500">{book.stockQuantity}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            book.isDeleted ? "bg-red-500" : "bg-green-500"
                          }`}
                        >
                          {book.isDeleted ? "Deleted" : book.availability}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {!book.isDeleted && (
                          <>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                              onClick={() => handleDeleteBook(book.bookId)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      No books found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Books;
