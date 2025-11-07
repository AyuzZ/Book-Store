import React, { useState, useEffect } from "react";
import PublicationService from "@/services/PublicationService";

const PublicationsPage = () => {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "publicationId", direction: "ascending" });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [newPublicationName, setNewPublicationName] = useState("");
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Fetch publications on component mount
  useEffect(() => {
    fetchAllPublications();
  }, []);

  const fetchAllPublications = async () => {
    try {
      setLoading(true);
      const response = await PublicationService.getAllPublications();
      console.log("Publications response:", response);
      setPublications(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading publications:", error);
      // Check specific error cases
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
        setMessage({
          text: `Failed to load publications: ${error.response.status} ${error.response.data}`,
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

  const getSortedPublications = () => {
    const sortedPublications = [...publications];
    sortedPublications.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? 1 : -1;
      }
      return 0;
    });
    return sortedPublications;
  };

  // Filter publications by search term
  const filteredPublications = getSortedPublications().filter((publication) =>
    publication.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle publication creation
  const handleAddPublication = async () => {
    if (!newPublicationName.trim()) {
      setMessage({ text: "Publication name cannot be empty", type: "error" });
      return;
    }

    try {
      await PublicationService.createPublication({ name: newPublicationName });
      setMessage({ text: "Publication added successfully", type: "success" });
      setNewPublicationName("");
      setShowAddModal(false);
      fetchAllPublications();
    } catch (error) {
      console.error("Error adding publication:", error);
      setMessage({
        text: error.response?.data || "Failed to add publication",
        type: "error",
      });
      setShowAddModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle publication update
  const handleUpdatePublication = async () => {
    if (!newPublicationName.trim()) {
      setMessage({ text: "Publication name cannot be empty", type: "error" });
      return;
    }

    try {
      await PublicationService.updatePublication(selectedPublication.publicationId, {
        name: newPublicationName,
      });
      setMessage({ text: "Publication updated successfully", type: "success" });
      setNewPublicationName("");
      setShowUpdateModal(false);
      setSelectedPublication(null);
      fetchAllPublications();
    } catch (error) {
      console.error("Error updating publication:", error);
      setMessage({
        text: error.response?.data || "Failed to update publication",
        type: "error",
      });
      setShowUpdateModal(false); // Close the modal even when an error occurs
    }
  };

  // Handle publication deletion
  const handleDeletePublication = async (publicationId) => {
    if (window.confirm("Are you sure you want to delete this publication?")) {
      try {
        await PublicationService.softDeletePublication(publicationId);
        setMessage({ text: "Publication deleted successfully", type: "success" });
        fetchAllPublications();
      } catch (error) {
        console.error("Error deleting publication:", error);
        setMessage({ text: "Failed to delete publication", type: "error" });
      }
    }
  };

  // Open update modal
  const openUpdateModal = (publication) => {
    setSelectedPublication(publication);
    setNewPublicationName(publication.name);
    setShowUpdateModal(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-5xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Publications Management</h1>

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

        {/* Search and Add Publication Row */}
        <div className="flex justify-between mb-4">
          <div className="w-1/2">
            <input
              type="text"
              placeholder="Search publications by name..."
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            Add Publication
          </button>
        </div>

        {/* Publications Table */}
        {loading ? (
          <div className="text-center py-4 bg-white rounded shadow-sm">Loading publications...</div>
        ) : (
          <div className="overflow-hidden rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("publicationId")}
                  >
                    ID{" "}
                    {sortConfig.key === "publicationId" &&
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
                {filteredPublications.length > 0 ? (
                  filteredPublications.map((publication) => (
                    <tr
                      key={publication.publicationId}
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{publication.publicationId}</td>
                      <td className="px-6 py-4 text-gray-500">{publication.name}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            publication.isDeleted ? "bg-red-500" : "bg-green-500"
                          }`}
                        >
                          {publication.isDeleted ? "Deleted" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {!publication.isDeleted && (
                          <>
                            <button
                              className="bg-[#7b7fdd] text-white px-3 py-1 rounded mr-2 hover:bg-[#6a6dca]"
                              onClick={() => openUpdateModal(publication)}
                            >
                              Update
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                              onClick={() => handleDeletePublication(publication.publicationId)}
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
                      No publications found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Publication Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Add New Publication</h2>
              <input
                type="text"
                placeholder="Publication Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newPublicationName}
                onChange={(e) => setNewPublicationName(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewPublicationName("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleAddPublication}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Publication Modal */}
        {showUpdateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Update Publication</h2>
              <input
                type="text"
                placeholder="Publication Name"
                className="w-full p-2 mb-4 border rounded shadow-sm text-gray-500"
                value={newPublicationName}
                onChange={(e) => setNewPublicationName(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowUpdateModal(false);
                    setNewPublicationName("");
                    setSelectedPublication(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleUpdatePublication}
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

export default PublicationsPage;
