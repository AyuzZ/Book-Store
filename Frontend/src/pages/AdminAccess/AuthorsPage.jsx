import React, { useState, useEffect } from "react";
import AuthorService from "@/services/AuthorService";

const AuthorsPage = () => {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "authorId", direction: "ascending" });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Fetch authors on component mount
  useEffect(() => {
    fetchAllAuthors();
  }, []);

  const fetchAllAuthors = async () => {
    try {
      setLoading(true);
      const response = await AuthorService.getAllAuthors();
      console.log("Authors response:", response);
      setAuthors(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading authors:", error);
      // Check specific error cases
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
        setMessage({
          text: `Failed to load authors: ${error.response.status} ${error.response.data}`,
          type: "error",
        });
      } else if (error.request) {
        // The request was made but no response was received
        console.error("Error request:", error.request);
        setMessage({
          text: "Server not responding. Please check your connection.",
          type: "error",
        });
      } else {
        // Something happened in setting up the request that triggered an Error
        setMessage({
          text: `An error occurred: ${error.message}`,
          type: "error",
        });
      }
      setLoading(false);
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

  const getSortedAuthors = () => {
    const sortedAuthors = [...authors];
    sortedAuthors.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? 1 : -1;
      }
      return 0;
    });
    return sortedAuthors;
  };

  // Filter authors by search term
  const filteredAuthors = getSortedAuthors().filter((author) =>
    author.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle author creation
  const handleAddAuthor = async () => {
    if (!newAuthorName.trim()) {
      setMessage({ text: "Author name cannot be empty", type: "error" });
      return;
    }

    try {
      await AuthorService.createAuthor({ name: newAuthorName });
      setMessage({ text: "Author added successfully", type: "success" });
      setNewAuthorName("");
      setShowAddModal(false);
      fetchAllAuthors();
    } catch (error) {
      console.error("Error adding author:", error);
      setMessage({
        text: error.response?.data || "Failed to add author",
        type: "error",
      });
      setShowAddModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle author update
  const handleUpdateAuthor = async () => {
    if (!newAuthorName.trim()) {
      setMessage({ text: "Author name cannot be empty", type: "error" });
      return;
    }

    try {
      await AuthorService.updateAuthor(selectedAuthor.authorId, { name: newAuthorName });
      setMessage({ text: "Author updated successfully", type: "success" });
      setNewAuthorName("");
      setShowUpdateModal(false);
      setSelectedAuthor(null);
      fetchAllAuthors();
    } catch (error) {
      console.error("Error updating author:", error);
      setMessage({
        text: error.response?.data || "Failed to update author",
        type: "error",
      });
      setShowUpdateModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle author deletion
  const handleDeleteAuthor = async (authorId) => {
    if (window.confirm("Are you sure you want to delete this author?")) {
      try {
        await AuthorService.softDeleteAuthor(authorId);
        setMessage({ text: "Author deleted successfully", type: "success" });
        fetchAllAuthors();
      } catch (error) {
        console.error("Error deleting author:", error);
        setMessage({ text: "Failed to delete author", type: "error" });
      }
    }
  };

  // Open update modal
  const openUpdateModal = (author) => {
    setSelectedAuthor(author);
    setNewAuthorName(author.name);
    setShowUpdateModal(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-5xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Authors Management</h1>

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

        {/* Search and Add Author Row */}
        <div className="flex justify-between mb-4">
          <div className="w-1/2">
            <input
              type="text"
              placeholder="Search authors by name..."
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            Add Author
          </button>
        </div>

        {/* Authors Table */}
        {loading ? (
          <div className="text-center py-4 bg-white rounded shadow-sm">Loading authors...</div>
        ) : (
          <div className="overflow-hidden rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("authorId")}
                  >
                    ID{" "}
                    {sortConfig.key === "authorId" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("name")}
                  >
                    Name{" "}
                    {sortConfig.key === "name" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("isDeleted")}
                  >
                    Status{" "}
                    {sortConfig.key === "isDeleted" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredAuthors.length > 0 ? (
                  filteredAuthors.map((author) => (
                    <tr
                      key={author.authorId}
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{author.authorId}</td>
                      <td className="px-6 py-4 text-gray-500">{author.name}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            author.isDeleted ? "bg-red-500" : "bg-green-500"
                          }`}
                        >
                          {author.isDeleted ? "Deleted" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {!author.isDeleted && (
                          <>
                            <button
                              className="bg-[#7b7fdd] text-white px-3 py-1 rounded mr-2 hover:bg-[#6a6dca]"
                              onClick={() => openUpdateModal(author)}
                            >
                              Update
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                              onClick={() => handleDeleteAuthor(author.authorId)}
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
                    <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                      No authors found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Author Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Add New Author</h2>
              <input
                type="text"
                placeholder="Author Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newAuthorName}
                onChange={(e) => setNewAuthorName(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewAuthorName("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleAddAuthor}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Author Modal */}
        {showUpdateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Update Author</h2>
              <input
                type="text"
                placeholder="Author Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newAuthorName}
                onChange={(e) => setNewAuthorName(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowUpdateModal(false);
                    setNewAuthorName("");
                    setSelectedAuthor(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleUpdateAuthor}
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthorsPage;
