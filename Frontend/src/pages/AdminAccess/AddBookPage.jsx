import React, { useState } from "react";
import bookService from "@/services/BookService";
import { useNavigate } from "react-router-dom";

const AddBookPage = () => {
  const navigate = useNavigate();
  const [bookData, setBookData] = useState({
    title: "",
    isbn: "",
    description: "",
    price: 0,
    language: "",
    format: "",
    stockQuantity: 0,
    availability: "InStock",
    publishedDate: new Date().toISOString().split("T")[0],
    hasArrived: true,
    arrivalDate: null,
    awardWinner: false,
    containsNewPublication: false,
    containsNewAuthor: false,
    containsNewGenre: false,
    existingPublicationId: null,
    existingAuthorIds: [],
    existingGenreIds: [],
    newPublication: null,
    newAuthors: [],
    newGenres: [],
  });

  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle input changes for simple fields
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBookData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle number input changes
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setBookData((prev) => ({
      ...prev,
      [name]: value === "" ? "" : Number(value),
    }));
  };

  // Handle file upload
  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  // Handle new author addition
  const handleAddNewAuthor = () => {
    setBookData((prev) => ({
      ...prev,
      newAuthors: [...prev.newAuthors, { name: "" }],
    }));
  };

  // Handle new author changes
  const handleNewAuthorChange = (index, e) => {
    const { value } = e.target;
    setBookData((prev) => {
      const updatedAuthors = [...prev.newAuthors];
      updatedAuthors[index] = { ...updatedAuthors[index], name: value };
      return { ...prev, newAuthors: updatedAuthors };
    });
  };

  // Handle new genre addition
  const handleAddNewGenre = () => {
    setBookData((prev) => ({
      ...prev,
      newGenres: [...prev.newGenres, { name: "", description: "" }],
    }));
  };

  // Handle new genre changes
  const handleNewGenreChange = (index, field, e) => {
    const { value } = e.target;
    setBookData((prev) => {
      const updatedGenres = [...prev.newGenres];
      updatedGenres[index] = { ...updatedGenres[index], [field]: value };
      return { ...prev, newGenres: updatedGenres };
    });
  };

  // Handle new publication changes
  const handleNewPublicationChange = (e) => {
    const { value } = e.target;
    setBookData((prev) => ({
      ...prev,
      newPublication: { name: value },
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await bookService.createBook(bookData, imageFile);
      navigate("/books"); // Redirect after successful creation
    } catch (err) {
      setError(err.message || "Failed to create book");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Add New Book</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Book Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title*</label>
              <input
                type="text"
                name="title"
                value={bookData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ISBN*</label>
              <input
                type="text"
                name="isbn"
                value={bookData.isbn}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description*</label>
              <textarea
                name="description"
                value={bookData.description}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                rows="3"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price*</label>
              <input
                type="number"
                name="price"
                value={bookData.price}
                onChange={handleNumberChange}
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Language*</label>
              <input
                type="text"
                name="language"
                value={bookData.language}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Format*</label>
              <input
                type="text"
                name="format"
                value={bookData.format}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock Quantity*
              </label>
              <input
                type="number"
                name="stockQuantity"
                value={bookData.stockQuantity}
                onChange={handleNumberChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Availability*</label>
              <select
                name="availability"
                value={bookData.availability}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              >
                <option value="Stock">Stock</option>
                <option value="Physical Library Access">Physical Library Access</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Published Date*
              </label>
              <input
                type="date"
                name="publishedDate"
                value={bookData.publishedDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Book Cover Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
              />
            </div>
          </div>
        </div>

        {/* Arrival Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Arrival Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="hasArrived"
                name="hasArrived"
                checked={bookData.hasArrived}
                onChange={handleInputChange}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="hasArrived" className="ml-2 block text-sm text-gray-700">
                Has Arrived
              </label>
            </div>
            {!bookData.hasArrived && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Arrival Date</label>
                <input
                  type="date"
                  name="arrivalDate"
                  value={bookData.arrivalDate || ""}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            )}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="awardWinner"
                name="awardWinner"
                checked={bookData.awardWinner}
                onChange={handleInputChange}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="awardWinner" className="ml-2 block text-sm text-gray-700">
                Award Winner
              </label>
            </div>
          </div>
        </div>

        {/* Publication Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Publication Information</h2>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="containsNewPublication"
                name="containsNewPublication"
                checked={bookData.containsNewPublication}
                onChange={handleInputChange}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="containsNewPublication" className="ml-2 block text-sm text-gray-700">
                Add New Publication
              </label>
            </div>

            {bookData.containsNewPublication ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Publication Name*
                </label>
                <input
                  type="text"
                  value={bookData.newPublication?.name || ""}
                  onChange={handleNewPublicationChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Existing Publication ID
                </label>
                <input
                  type="number"
                  name="existingPublicationId"
                  value={bookData.existingPublicationId || ""}
                  onChange={handleNumberChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                />
              </div>
            )}
          </div>
        </div>

        {/* Author Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Author Information</h2>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="containsNewAuthor"
                name="containsNewAuthor"
                checked={bookData.containsNewAuthor}
                onChange={handleInputChange}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded text-gray-900"
              />
              <label htmlFor="containsNewAuthor" className="ml-2 block text-sm text-gray-700">
                Add New Author(s)
              </label>
            </div>

            {bookData.containsNewAuthor ? (
              <div>
                <button
                  type="button"
                  onClick={handleAddNewAuthor}
                  className="mb-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Add Another Author
                </button>

                {bookData.newAuthors.map((author, index) => (
                  <div key={index} className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Author Name*
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={author.name}
                        onChange={(e) => handleNewAuthorChange(index, e)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                        required
                      />
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookData((prev) => ({
                              ...prev,
                              newAuthors: prev.newAuthors.filter((_, i) => i !== index),
                            }));
                          }}
                          className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Existing Author IDs (comma separated)
                </label>
                <input
                  type="text"
                  name="existingAuthorIds"
                  value={bookData.existingAuthorIds.join(",")}
                  onChange={(e) => {
                    const ids = e.target.value
                      .split(",")
                      .map((id) => id.trim())
                      .filter((id) => id !== "")
                      .map(Number);
                    setBookData((prev) => ({ ...prev, existingAuthorIds: ids }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                  placeholder="e.g., 1, 2, 3"
                />
              </div>
            )}
          </div>
        </div>

        {/* Genre Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Genre Information</h2>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="containsNewGenre"
                name="containsNewGenre"
                checked={bookData.containsNewGenre}
                onChange={handleInputChange}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded text-gray-900"
              />
              <label htmlFor="containsNewGenre" className="ml-2 block text-sm text-gray-700">
                Add New Genre(s)
              </label>
            </div>

            {bookData.containsNewGenre ? (
              <div>
                <button
                  type="button"
                  onClick={handleAddNewGenre}
                  className="mb-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Add Another Genre
                </button>

                {bookData.newGenres.map((genre, index) => (
                  <div key={index} className="mb-6 border-b pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Genre Name*
                        </label>
                        <input
                          type="text"
                          value={genre.name}
                          onChange={(e) => handleNewGenreChange(index, "name", e)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Genre Description*
                        </label>
                        <input
                          type="text"
                          value={genre.description}
                          onChange={(e) => handleNewGenreChange(index, "description", e)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                          required
                        />
                      </div>
                    </div>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setBookData((prev) => ({
                            ...prev,
                            newGenres: prev.newGenres.filter((_, i) => i !== index),
                          }));
                        }}
                        className="mt-2 px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm"
                      >
                        Remove Genre
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Existing Genre IDs (comma separated)
                </label>
                <input
                  type="text"
                  name="existingGenreIds"
                  value={bookData.existingGenreIds.join(",")}
                  onChange={(e) => {
                    const ids = e.target.value
                      .split(",")
                      .map((id) => id.trim())
                      .filter((id) => id !== "")
                      .map(Number);
                    setBookData((prev) => ({ ...prev, existingGenreIds: ids }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="e.g., 1, 2, 3"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            {isSubmitting ? "Creating..." : "Create Book"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBookPage;
