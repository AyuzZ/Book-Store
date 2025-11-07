import React, { useState, useEffect } from "react";
import BannerService from "@/services/BannerService";
import { format } from "date-fns";

const BannersPage = () => {
  // States
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [bannersPerPage] = useState(12);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);

  // Form states
  const [bannerForm, setBannerForm] = useState({
    bannerTitle: "",
    bannerDescription: "",
    startDate: "",
    endDate: "",
  });

  // Error states
  const [error, setError] = useState("");

  // Fetch banners based on active tab
  useEffect(() => {
    const fetchBanners = async () => {
      setLoading(true);
      try {
        let response;
        switch (activeTab) {
          case "active":
            response = await BannerService.getActiveBanners();
            break;
          case "inactive":
            response = await BannerService.getInactiveBanners();
            break;
          case "released":
            response = await BannerService.getNewlyReleasedBanners();
            break;
          default:
            response = await BannerService.getAllBanners();
        }

        if (response && response.data) {
          setBanners(response.data);
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching banners:", err);
        setError("Failed to load banners. Please try again later.");
        setLoading(false);
      }
    };

    fetchBanners();
  }, [activeTab]);

  // Filtering banners based on search term
  const filteredBanners = banners.filter((banner) =>
    banner.bannerTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const indexOfLastBanner = currentPage * bannersPerPage;
  const indexOfFirstBanner = indexOfLastBanner - bannersPerPage;
  const currentBanners = filteredBanners.slice(indexOfFirstBanner, indexOfLastBanner);
  const totalPages = Math.ceil(filteredBanners.length / bannersPerPage);

  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to first page when changing tabs
  };

  // Handle input change for forms
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBannerForm({
      ...bannerForm,
      [name]: value,
    });
  };

  // Handle banner creation
  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...bannerForm,
        startDate: new Date(bannerForm.startDate).toISOString(),
        endDate: new Date(bannerForm.endDate).toISOString(),
      };
      await BannerService.createBanner(payload);
      setShowCreateForm(false);
      setBannerForm({
        bannerTitle: "",
        bannerDescription: "",
        startDate: "",
        endDate: "",
      });
      // Refresh banner list
      const response = await BannerService.getAllBanners();
      if (response && response.data) {
        setBanners(response.data);
      }
      setError("");
    } catch (err) {
      console.error("Error creating banner:", err);
      setError("Failed to create banner. Please check your inputs and try again.");
    }
  };

  // Handle banner update
  const handleUpdateBanner = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...bannerForm,
        startDate: new Date(bannerForm.startDate).toISOString(),
        endDate: new Date(bannerForm.endDate).toISOString(),
      };
      await BannerService.updateBanner(selectedBanner.bannerId, payload);
      setShowEditForm(false);
      setSelectedBanner(null);
      setBannerForm({
        bannerTitle: "",
        bannerDescription: "",
        startDate: "",
        endDate: "",
      });
      // Refresh banner list
      const response = await BannerService.getAllBanners();
      if (response && response.data) {
        setBanners(response.data);
      }
      setError("");
    } catch (err) {
      console.error("Error updating banner:", err);
      setError("Failed to update banner. Please check your inputs and try again.");
    }
  };

  // Handle banner deletion
  const handleDeleteBanner = async (id) => {
    if (window.confirm("Are you sure you want to delete this banner?")) {
      try {
        await BannerService.deleteBanner(id);
        // Refresh banner list after deletion
        const response = await BannerService.getAllBanners();
        if (response && response.data) {
          setBanners(response.data);
        }
      } catch (err) {
        console.error("Error deleting banner:", err);
        setError("Failed to delete banner. Please try again later.");
      }
    }
  };

  // Open edit form and populate with banner data
  const openEditForm = (banner) => {
    setSelectedBanner(banner);
    setBannerForm({
      bannerTitle: banner.bannerTitle,
      bannerDescription: banner.bannerDescription,
      startDate: format(new Date(banner.startDate), "yyyy-MM-dd'T'HH:mm"),
      endDate: format(new Date(banner.endDate), "yyyy-MM-dd'T'HH:mm"),
    });
    setShowEditForm(true);
    setShowCreateForm(false);
  };

  // Format date for display
  const formatDate = (dateString) => {
    return format(new Date(dateString), "PPP p");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#c8d6f5] p-4">
      <div className="w-full max-w-7xl">
        <h1 className="text-2xl font-bold mb-4 text-[#7b7fdd]">Banner Management</h1>

        {error && (
          <div className="p-4 mb-4 rounded shadow-sm bg-red-100 text-red-700">
            {error}
            <button className="float-right" onClick={() => setError("")}>
              &times;
            </button>
          </div>
        )}

        {/* Banner actions */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <div className="flex space-x-2 mb-4 md:mb-0">
            <button
              onClick={() => {
                setShowCreateForm(!showCreateForm);
                setShowEditForm(false);
                setBannerForm({
                  bannerTitle: "",
                  bannerDescription: "",
                  startDate: "",
                  endDate: "",
                });
              }}
              className="bg-[#7b7fdd] hover:bg-[#6a6dca] text-white px-4 py-2 rounded shadow-sm"
            >
              {showCreateForm ? "Cancel" : "Create New Banner"}
            </button>
          </div>
          <div className="w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search by banner title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 border rounded shadow-sm bg-white text-gray-500"
            />
          </div>
        </div>

        {/* Banner create form */}
        {showCreateForm && (
          <div className="bg-white shadow-sm rounded p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Create New Banner</h2>
            <form onSubmit={handleCreateBanner}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Banner Title</label>
                  <input
                    type="text"
                    name="bannerTitle"
                    value={bannerForm.bannerTitle}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Banner Description
                  </label>
                  <input
                    type="text"
                    name="bannerDescription"
                    value={bannerForm.bannerDescription}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={bannerForm.startDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={bannerForm.endDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-gray-300 px-4 py-2 rounded mr-2 hover:bg-gray-400 shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                >
                  Create Banner
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Banner edit form */}
        {showEditForm && selectedBanner && (
          <div className="bg-white shadow-sm rounded p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-[#7b7fdd]">Edit Banner</h2>
            <form onSubmit={handleUpdateBanner}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Banner Title</label>
                  <input
                    type="text"
                    name="bannerTitle"
                    value={bannerForm.bannerTitle}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Banner Description
                  </label>
                  <input
                    type="text"
                    name="bannerDescription"
                    value={bannerForm.bannerDescription}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={bannerForm.startDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    value={bannerForm.endDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border rounded shadow-sm text-gray-500"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4 space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditForm(false);
                    setSelectedBanner(null);
                  }}
                  className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400 shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#7b7fdd] text-white px-4 py-2 rounded hover:bg-[#6a6dca] shadow-sm"
                >
                  Update Banner
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Banner tabs */}
        <div className="mb-6 border-b">
          <ul className="flex flex-wrap -mb-px">
            <li className="mr-2">
              <button
                className={`inline-block py-2 px-4 font-medium text-sm ${
                  activeTab === "all"
                    ? "text-[#7b7fdd] border-b-2 border-[#7b7fdd]"
                    : "text-gray-500 hover:text-[#7b7fdd]"
                }`}
                onClick={() => handleTabChange("all")}
              >
                All Banners
              </button>
            </li>
            <li className="mr-2">
              <button
                className={`inline-block py-2 px-4 font-medium text-sm ${
                  activeTab === "active"
                    ? "text-[#7b7fdd] border-b-2 border-[#7b7fdd]"
                    : "text-gray-500 hover:text-[#7b7fdd]"
                }`}
                onClick={() => handleTabChange("active")}
              >
                Active Banners
              </button>
            </li>
            <li className="mr-2">
              <button
                className={`inline-block py-2 px-4 font-medium text-sm ${
                  activeTab === "inactive"
                    ? "text-[#7b7fdd] border-b-2 border-[#7b7fdd]"
                    : "text-gray-500 hover:text-[#7b7fdd]"
                }`}
                onClick={() => handleTabChange("inactive")}
              >
                Inactive Banners
              </button>
            </li>
            <li className="mr-2">
              <button
                className={`inline-block py-2 px-4 font-medium text-sm ${
                  activeTab === "released"
                    ? "text-[#7b7fdd] border-b-2 border-[#7b7fdd]"
                    : "text-gray-500 hover:text-[#7b7fdd]"
                }`}
                onClick={() => handleTabChange("released")}
              >
                New Release Banners
              </button>
            </li>
          </ul>
        </div>

        {/* Banner table */}
        <div className="overflow-hidden rounded-lg shadow-sm">
          {loading ? (
            <div className="flex justify-center items-center p-10 bg-white">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#7b7fdd]"></div>
            </div>
          ) : currentBanners.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="bg-[#7b7fdd] text-white">
                  <th className="px-6 py-4 text-left font-normal text-lg">ID</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Title</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Description</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Start Date</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">End Date</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Status</th>
                  <th className="px-6 py-4 text-left font-normal text-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {currentBanners.map((banner) => {
                  const now = new Date();
                  const startDate = new Date(banner.startDate);
                  const endDate = new Date(banner.endDate);
                  const isActive = now >= startDate && now <= endDate;

                  return (
                    <tr 
                      key={banner.bannerId} 
                      className="border-t border-gray-100 hover:bg-[#f0f1ff] cursor-pointer"
                    >
                      <td className="px-6 py-4 text-gray-500">{banner.bannerId}</td>
                      <td className="px-6 py-4 text-gray-500">{banner.bannerTitle}</td>
                      <td className="px-6 py-4 text-gray-500">
                        {banner.bannerDescription.length > 50
                          ? `${banner.bannerDescription.substring(0, 50)}...`
                          : banner.bannerDescription}
                      </td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(banner.startDate)}</td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(banner.endDate)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => openEditForm(banner)}
                          className="bg-[#7b7fdd] text-white px-3 py-1 rounded mr-2 hover:bg-[#6a6dca]"
                        >
                          Update
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(banner.bannerId)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-10 text-center text-gray-500 bg-white">
              No banners found. {activeTab !== "all" && "Try switching to 'All Banners' tab."}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && filteredBanners.length > bannersPerPage && (
          <div className="flex justify-center mt-6">
            <nav className="flex items-center">
              <button
                onClick={() => paginate(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`${
                  currentPage === 1
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gray-200 hover:bg-gray-300"
                } text-gray-800 font-bold py-2 px-4 rounded-l`}
              >
                Prev
              </button>
              <div className="flex">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                  )
                  .map((page, index, array) => {
                    // Add ellipsis
                    if (index > 0 && page > array[index - 1] + 1) {
                      return (
                        <React.Fragment key={`ellipsis-${page}`}>
                          <span className="bg-gray-100 text-gray-800 py-2 px-4">...</span>
                          <button
                            key={page}
                            onClick={() => paginate(page)}
                            className={`${
                              currentPage === page
                                ? "bg-[#7b7fdd] text-white"
                                : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                            } font-bold py-2 px-4`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => paginate(page)}
                        className={`${
                          currentPage === page
                            ? "bg-[#7b7fdd] text-white"
                            : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                        } font-bold py-2 px-4`}
                      >
                        {page}
                      </button>
                    );
                  })}
              </div>
              <button
                onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`${
                  currentPage === totalPages
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gray-200 hover:bg-gray-300"
                } text-gray-800 font-bold py-2 px-4 rounded-r`}
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default BannersPage;