import axios from "axios";

class BookService {
  static BASE_URL = "https://localhost:7005/api/Book";

  static async createBook(bookData, imageFile) {
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      // Append all book data fields
      formData.append("Title", bookData.title);
      formData.append("ISBN", bookData.isbn);
      formData.append("Description", bookData.description);
      formData.append("Price", bookData.price);
      formData.append("Language", bookData.language);
      formData.append("Format", bookData.format);
      formData.append("StockQuantity", bookData.stockQuantity);
      formData.append("Availability", bookData.availability);
      formData.append("PublishedDate", bookData.publishedDate);
      formData.append("HasArrived", bookData.hasArrived);
      formData.append("AwardWinner", bookData.awardWinner);

      if (bookData.arrivalDate) {
        formData.append("ArrivalDate", bookData.arrivalDate);
      }

      // Handle publication
      formData.append("ContainsNewPublication", bookData.containsNewPublication);
      if (bookData.containsNewPublication && bookData.newPublication) {
        formData.append("NewPublication", JSON.stringify(bookData.newPublication));
      } else if (bookData.existingPublicationId) {
        formData.append("ExistingPublicationId", bookData.existingPublicationId);
      }

      // Handle authors
      formData.append("ContainsNewAuthor", bookData.containsNewAuthor);
      if (bookData.containsNewAuthor && bookData.newAuthors.length > 0) {
        bookData.newAuthors.forEach((author) => {
          formData.append("NewAuthors", JSON.stringify(author));
        });
      } else if (bookData.existingAuthorIds.length > 0) {
        bookData.existingAuthorIds.forEach((id) => {
          formData.append("ExistingAuthorIds", id);
        });
      }

      // Handle genres
      formData.append("ContainsNewGenre", bookData.containsNewGenre);
      if (bookData.containsNewGenre && bookData.newGenres.length > 0) {
        bookData.newGenres.forEach((genre) => {
          formData.append("NewGenres", JSON.stringify(genre));
        });
      } else if (bookData.existingGenreIds.length > 0) {
        bookData.existingGenreIds.forEach((id) => {
          formData.append("ExistingGenreIds", id);
        });
      }

      // Append image file
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await axios.post(`${BookService.BASE_URL}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      return response;
    } catch (err) {
      console.error("Error in BookService.createBook:", err);
      throw err;
    }
  }

  static async updateBook(bookId, bookData, imageFile) {
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      if (imageFile) {
        formData.append("image", imageFile);
      }

      // Append the book properties directly as form fields
      for (let key in bookData) {
        if (
          key !== "newAuthors" &&
          key !== "newGenres" &&
          bookData[key] !== undefined &&
          bookData[key] !== null
        ) {
          formData.append(key, bookData[key]);
        }
      }

      if (bookData.containsNewAuthor && bookData.newAuthors?.length) {
        bookData.newAuthors.forEach((author) => {
          formData.append("NewAuthors", JSON.stringify(author));
        });
      }

      if (bookData.containsNewGenre && bookData.newGenres?.length) {
        bookData.newGenres.forEach((genre) => {
          formData.append("NewGenres", JSON.stringify(genre));
        });
      }

      const response = await axios.put(`${BookService.BASE_URL}/${bookId}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      return response;
    } catch (err) {
      console.error("Error in BookService.updateBook:", err);
      throw err;
    }
  }

  static async softDeleteBook(bookId) {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.delete(`${BookService.BASE_URL}/id/${bookId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response;
    } catch (err) {
      console.error("Error in BookService.softDeleteBook:", err);
      throw err;
    }
  }

  static async getAllBooks() {
    try {
      var token = localStorage.getItem("token");
      const response = await axios.get(`${BookService.BASE_URL}/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response;
    } catch (err) {
      console.log("error in BookService.getAllBooks");
      throw err;
    }
  }

  static async getPaginatedBooks(params) {
    try {
      const url = params
        ? `${BookService.BASE_URL}?${params.toString()}`
        : `${BookService.BASE_URL}`;
      const response = await axios.get(url);
      return response;
    } catch (err) {
      console.log("error in BookService.getPaginatedBooks");
      throw err;
    }
  }

  static async getBookById(id) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/id/${id}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBookById");
      throw err;
    }
  }

  static async getBookByIsbn(isbn) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/isbn/${isbn}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBookByIsbn");
      throw err;
    }
  }

  static async getBookByTitle(title) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/title/${title}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBookByTitle");
      throw err;
    }
  }

  static async getBooksByDescription(keyword) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/description/${keyword}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByDescription");
      throw err;
    }
  }

  static async getBooksByAuthorId(authorId) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/author/${authorId}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByAuthorId");
      throw err;
    }
  }

  static async getBooksByGenreId(genreId) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/genre/${genreId}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByGenreId");
      throw err;
    }
  }

  static async getBooksByPublicationId(publicationId) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/publication/${publicationId}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByPublicationId");
      throw err;
    }
  }

  static async getBooksByAvailability(availability) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/availability/${availability}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByAvailability");
      throw err;
    }
  }

  static async getBooksByLanguage(language) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/language/${language}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByLanguage");
      throw err;
    }
  }

  static async getBooksByFormat(format) {
    try {
      const response = await axios.get(`${BookService.BASE_URL}/format/${format}`);
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByFormat");
      throw err;
    }
  }

  static async getBooksByPriceRange(minPrice, maxPrice) {
    try {
      const response = await axios.get(
        `${BookService.BASE_URL}/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}`
      );
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksByPriceRange");
      throw err;
    }
  }

  static async getBooksSorted(sortBy, ascending = true) {
    try {
      const response = await axios.get(
        `${BookService.BASE_URL}/sort?sortBy=${sortBy}&ascending=${ascending}`
      );
      return response;
    } catch (err) {
      console.log("error in BookService.getBooksSorted");
      throw err;
    }
  }
}

export default BookService;
