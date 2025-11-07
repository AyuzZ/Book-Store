import React, { useState, useEffect } from "react";
import DiscountService from "@/services/DiscountService";

const Discounts = () => {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "discountId", direction: "ascending" });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [formData, setFormData] = useState({
    discountPercentage: "",
    startDate: "",
    endDate: "",
    bookId: "",
  });
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Fetch discounts on component mount
  useEffect(() => {
    fetchAllDiscounts();
  }, []);

  const fetchAllDiscounts = async () => {
    try {
      setLoading(true);
      const response = await DiscountService.getAllDiscounts();
      console.log("Discounts response:", response);
      setDiscounts(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading discounts:", error);
      // Check specific error cases
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
        setMessage({
          text: `Failed to load discounts: ${error.response.status} ${error.response.data}`,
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

  const getSortedDiscounts = () => {
    const sortedDiscounts = [...discounts];
    sortedDiscounts.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "ascending" ? 1 : -1;
      }
      return 0;
    });
    return sortedDiscounts;
  };

  // Filter discounts by search term (searching by discount percentage or book ID)
  const filteredDiscounts = getSortedDiscounts().filter((discount) =>
    discount.discountPercentage.toString().includes(searchTerm) ||
    discount.bookId.toString().includes(searchTerm)
  );

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form data
  const validateFormData = () => {
    if (!formData.discountPercentage || formData.discountPercentage <= 0 || formData.discountPercentage >= 100) {
      setMessage({ text: "Discount percentage must be between 0 and 100", type: "error" });
      return false;
    }
    if (!formData.startDate) {
      setMessage({ text: "Start date is required", type: "error" });
      return false;
    }
    if (!formData.endDate) {
      setMessage({ text: "End date is required", type: "error" });
      return false;
    }
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      setMessage({ text: "End date must be after start date", type: "error" });
      return false;
    }
    if (!formData.bookId || formData.bookId <= 0) {
      setMessage({ text: "Valid book ID is required", type: "error" });
      return false;
    }
    return true;
  };

  // Handle discount creation
  const handleAddDiscount = async () => {
    if (!validateFormData()) return;

    try {
      const discountData = {
        discountPercentage: parseFloat(formData.discountPercentage),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        bookId: parseInt(formData.bookId),
      };

      await DiscountService.createDiscount(discountData);
      setMessage({ text: "Discount added successfully", type: "success" });
      resetForm();
      setShowAddModal(false);
      fetchAllDiscounts();
    } catch (error) {
      console.error("Error adding discount:", error);
      setMessage({
        text: error.response?.data || "Failed to add discount",
        type: "error",
      });
      setShowAddModal(false);
    }
  };

  // Handle discount update
  const handleUpdateDiscount = async () => {
    if (!validateFormData()) return;

    try {
      const discountData = {
        discountId: selectedDiscount.discountId,
        discountPercentage: parseFloat(formData.discountPercentage),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        bookId: parseInt(formData.bookId),
      };

      await DiscountService.updateDiscount(discountData);
      setMessage({ text: "Discount updated successfully", type: "success" });
      resetForm();
      setShowUpdateModal(false);
      setSelectedDiscount(null);
      fetchAllDiscounts();
    } catch (error) {
      console.error("Error updating discount:", error);
      setMessage({
        text: error.response?.data || "Failed to update discount",
        type: "error",
      });
      setShowUpdateModal(false);
    }
  };

  // Handle discount deletion
  const handleDeleteDiscount = async (discountId) => {
    if (window.confirm("Are you sure you want to delete this discount?")) {
      try {
        await DiscountService.deleteDiscount(discountId);
        setMessage({ text: "Discount deleted successfully", type: "success" });
        fetchAllDiscounts();
      } catch (error) {
        console.error("Error deleting discount:", error);
        setMessage({ text: "Failed to delete discount", type: "error" });
      }
    }
  };

  // Open update modal
  const openUpdateModal = (discount) => {
    setSelectedDiscount(discount);
    setFormData({
      discountPercentage: discount.discountPercentage,
      startDate: new Date(discount.startDate).toISOString().split('T')[0],
      endDate: new Date(discount.endDate).toISOString().split('T')[0],
      bookId: discount.bookId,
    });
    setShowUpdateModal(true);
  };

  // Reset form data
  const resetForm = () => {
    setFormData({
      discountPercentage: "",
      startDate: "",
      endDate: "",
      bookId: "",
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Check if discount is active
  const isDiscountActive = (startDate, endDate) => {
    const currentDate = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    return currentDate >= start && currentDate <= end;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-7xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Discounts Management</h1>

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

        {/* Search and Add Discount Row */}
        <div className="flex justify-between mb-4">
          <div className="w-1/2">
            <input
              type="text"
              placeholder="Search by discount percentage or book ID..."
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            Add Discount
          </button>
        </div>

        {/* Discounts Table */}
        {loading ? (
          <div className="text-center py-4 bg-white rounded shadow-sm">Loading discounts...</div>
        ) : (
          <div className="overflow-hidden rounded-lg shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("discountId")}
                  >
                    ID{" "}
                    {sortConfig.key === "discountId" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("discountPercentage")}
                  >
                    Percentage{" "}
                    {sortConfig.key === "discountPercentage" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("startDate")}
                  >
                    Start Date{" "}
                    {sortConfig.key === "startDate" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("endDate")}
                  >
                    End Date{" "}
                    {sortConfig.key === "endDate" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th
                    className="px-6 py-4 text-left font-normal text-lg cursor-pointer"
                    onClick={() => requestSort("bookId")}
                  >
                    Book ID{" "}
                    {sortConfig.key === "bookId" &&
                      (sortConfig.direction === "ascending" ? "↑" : "↓")}
                  </th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Status</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredDiscounts.length > 0 ? (
                  filteredDiscounts.map((discount) => (
                    <tr
                      key={discount.discountId}
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{discount.discountId}</td>
                      <td className="px-6 py-4 text-gray-500">{discount.discountPercentage}%</td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(discount.startDate)}</td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(discount.endDate)}</td>
                      <td className="px-6 py-4 text-gray-500">{discount.bookId}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            isDiscountActive(discount.startDate, discount.endDate)
                              ? "bg-green-500"
                              : "bg-gray-500"
                          }`}
                        >
                          {isDiscountActive(discount.startDate, discount.endDate) ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          className="bg-[#7b7fdd] text-white px-3 py-1 rounded mr-2 hover:bg-[#6a6dca]"
                          onClick={() => openUpdateModal(discount)}
                        >
                          Update
                        </button>
                        <button
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                          onClick={() => handleDeleteDiscount(discount.discountId)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      No discounts found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Discount Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Add New Discount</h2>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Discount Percentage</label>
                <input
                  type="number"
                  name="discountPercentage"
                  placeholder="Discount Percentage (1-99)"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  min="1"
                  max="99"
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.startDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.endDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Book ID</label>
                <input
                  type="number"
                  name="bookId"
                  placeholder="Book ID"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.bookId}
                  onChange={handleInputChange}
                  min="1"
                />
              </div>

              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleAddDiscount}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Discount Modal */}
        {showUpdateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
              <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Update Discount</h2>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Discount Percentage</label>
                <input
                  type="number"
                  name="discountPercentage"
                  placeholder="Discount Percentage (1-99)"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  min="1"
                  max="99"
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.startDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.endDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Book ID</label>
                <input
                  type="number"
                  name="bookId"
                  placeholder="Book ID"
                  className="w-full p-2 border rounded shadow-sm text-gray-500"
                  value={formData.bookId}
                  onChange={handleInputChange}
                  min="1"
                />
              </div>

              <div className="flex justify-end">
                <button
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                  onClick={() => {
                    setShowUpdateModal(false);
                    resetForm();
                    setSelectedDiscount(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                  onClick={handleUpdateDiscount}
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

export default Discounts;