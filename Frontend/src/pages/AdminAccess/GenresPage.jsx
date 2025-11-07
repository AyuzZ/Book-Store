import React, { useState, useEffect } from "react";
import GenreService from "@/services/GenreService";

const GenresPage = () => {
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "genreId", direction: "ascending" });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [newGenreName, setNewGenreName] = useState("");
  const [newGenreDescription, setNewGenreDescription] = useState("");
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Fetch genres on component mount
  useEffect(() => {
    fetchAllGenres();
  }, []);

  const fetchAllGenres = async () => {
    try {
      setLoading(true);
      const response = await GenreService.getAllGenres();
      console.log("Genres response:", response);
      setGenres(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading genres:", error);
      // Check specific error cases
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
        setMessage({
          text: `Failed to load genres: ${error.response.status} ${error.response.data}`,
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

  const getSortedGenres = () => {
    const sortedGenres = [...genres];
    sortedGenres.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? 1 : -1;
      }
      return 0;
    });
    return sortedGenres;
  };

  // Filter genres by name only
  const filteredGenres = getSortedGenres().filter((genre) =>
    genre.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle genre creation
  const handleAddGenre = async () => {
    if (!newGenreName.trim()) {
      setMessage({ text: "Genre name cannot be empty", type: "error" });
      return;
    }

    try {
      await GenreService.createGenre({
        name: newGenreName,
        description: newGenreDescription,
      });
      setMessage({ text: "Genre added successfully", type: "success" });
      setNewGenreName("");
      setNewGenreDescription("");
      setShowAddModal(false);
      fetchAllGenres();
    } catch (error) {
      console.error("Error adding genre:", error);
      setMessage({
        text: error.response?.data || "Failed to add genre",
        type: "error",
      });
      setShowAddModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle genre update
  const handleUpdateGenre = async () => {
    if (!newGenreName.trim()) {
      setMessage({ text: "Genre name cannot be empty", type: "error" });
      return;
    }

    try {
      await GenreService.updateGenre(selectedGenre.genreId, {
        name: newGenreName,
        description: newGenreDescription,
      });
      setMessage({ text: "Genre updated successfully", type: "success" });
      setNewGenreName("");
      setNewGenreDescription("");
      setShowUpdateModal(false);
      setSelectedGenre(null);
      fetchAllGenres();
    } catch (error) {
      console.error("Error updating genre:", error);
      setMessage({
        text: error.response?.data || "Failed to update genre",
        type: "error",
      });
      setShowUpdateModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle genre deletion
  const handleDeleteGenre = async (genreId) => {
    if (window.confirm("Are you sure you want to delete this genre?")) {
      try {
        await GenreService.softDeleteGenre(genreId);
        setMessage({ text: "Genre deleted successfully", type: "success" });
        fetchAllGenres();
      } catch (error) {
        console.error("Error deleting genre:", error);
        setMessage({ text: "Failed to delete genre", type: "error" });
      }
    }
  };

  // Open update modal
  const openUpdateModal = (genre) => {
    setSelectedGenre(genre);
    setNewGenreName(genre.name);
    setNewGenreDescription(genre.description || "");
    setShowUpdateModal(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-5xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Genres Management</h1>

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

        {/* Search and Add Genre Row */}
        <div className="flex justify-between mb-4">
          <div className="w-1/2">
            <input
              type="text"
              placeholder="Search genres by name..."
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            Add Genre
          </button>
        </div>

        {/* Genres Table */}
        {loading ? (
          <div className="text-center py-4 bg-white rounded shadow-sm">Loading genres...</div>
        ) : (
          <div className="overflow-hidden rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("genreId")}
                  >
                    ID{" "}
                    {sortConfig.key === "genreId" &&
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
                  <th className="px-6 py-4 text-left font-normal text-lg">Description</th>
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
                {filteredGenres.length > 0 ? (
                  filteredGenres.map((genre) => (
                    <tr
                      key={genre.genreId}
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{genre.genreId}</td>
                      <td className="px-6 py-4 text-gray-500">{genre.name}</td>
                      <td className="px-6 py-4 text-gray-500">
                        {genre.description
                          ? genre.description.length > 100
                            ? `${genre.description.substring(0, 100)}...`
                            : genre.description
                          : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            genre.isDeleted ? "bg-red-500" : "bg-green-500"
                          }`}
                        >
                          {genre.isDeleted ? "Deleted" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {!genre.isDeleted && (
                          <>
                            <button
                              className="bg-[#7b7fdd] text-white px-3 py-1 rounded mr-2 hover:bg-[#6a6dca]"
                              onClick={() => openUpdateModal(genre)}
                            >
                              Update
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                              onClick={() => handleDeleteGenre(genre.genreId)}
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
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      No genres found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Genre Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Add New Genre</h2>
              <input
                type="text"
                placeholder="Genre Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newGenreName}
                onChange={(e) => setNewGenreName(e.target.value)}
              />
              <textarea
                placeholder="Genre Description (optional)"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500 h-32"
                value={newGenreDescription}
                onChange={(e) => setNewGenreDescription(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewGenreName("");
                    setNewGenreDescription("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleAddGenre}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Genre Modal */}
        {showUpdateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Update Genre</h2>
              <input
                type="text"
                placeholder="Genre Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newGenreName}
                onChange={(e) => setNewGenreName(e.target.value)}
              />
              <textarea
                placeholder="Genre Description (optional)"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500 h-32"
                value={newGenreDescription}
                onChange={(e) => setNewGenreDescription(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowUpdateModal(false);
                    setNewGenreName("");
                    setNewGenreDescription("");
                    setSelectedGenre(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleUpdateGenre}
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

export default GenresPage;
