import axiosInstance from "../utils/axiosInstance";

// GET all books
export const fetchBooks = async () => {
  const res = await axiosInstance.get("/api/books/all");
  return res.data;
};

//search for a book
export const searchBooksApi = async (query) => {
  const res = await axiosInstance.get("/api/books/search", {
    params: { q: query },
  });
  return res.data;
};
//search for specific User Books
export const searchMyBooks = async (query) => {
  const res = await axiosInstance.get("/api/books/my-books/search", {
    params: { q: query },
  });
  return res.data;
};

// GET logged-in user's books
export const fetchUserBooks = async () => {
  const res = await axiosInstance.get("/api/books/my-books");
  return res.data;
};

// UPLOAD (CREATE) a book
export const uploadBook = async (formData) => {
  const res = await axiosInstance.post("/api/books/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// EDIT a book
export const updateBook = async (bookId, formData) => {
  const res = await axiosInstance.put(`/api/books/${bookId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

// DELETE a book
export const deleteBook = async (bookId) => {
  const res = await axiosInstance.delete(`/api/books/${bookId}`);
  return res.data;
};

// MARK BOOK AS EXCHANGED
export const markBookAsExchanged = async (bookId) => {
  const res = await axiosInstance.put(`/api/books/${bookId}/mark-exchanged`);
  return res.data;
};

// MARK BOOK AS AVAILABLE
export const markBookAsAvailable = async (bookId) => {
  const res = await axiosInstance.put(`/api/books/${bookId}/mark-available`);
  return res.data;
};

export const getBookDetails = async (bookId) => {
  const res = await axiosInstance.get(`/api/books/${bookId}`);
  return res.data; // { book, likes_count, user_liked }
};

export const toggleBookLike = async (bookId) => {
  const res = await axiosInstance.post(`/api/books/${bookId}/like`);
  return res.data; // { liked, likes_count }
};

export const likeBook = async (bookId) => {
  const res = await axiosInstance.post(`/api/books/${bookId}/like`);
  return res.data; // { liked: true, likes_count }
};

export const unlikeBook = async (bookId) => {
  const res = await axiosInstance.delete(`/api/books/${bookId}/like`);
  return res.data; // { liked: false, likes_count }
};

export const fetchBookComments = async (bookId) => {
  const res = await axiosInstance.get(`/api/books/${bookId}/comments`);
  return res.data; // array
};

export const postBookComment = async (bookId, content) => {
  const res = await axiosInstance.post(`/api/books/${bookId}/comments`, {
    content,
  });
  return res.data;
};

export const addBookToCart = async (bookId) => {
  const res = await axiosInstance.post(`/api/books/${bookId}/add-to-cart`);
  return res.data;
};

// Get all items in user cart
export const fetchCartItems = async () => {
  const res = await axiosInstance.get("/api/books/get-cart");
  return res.data;
};

// Remove item from cart
export const removeFromCart = async (bookId) => {
  const res = await axiosInstance.delete(
    `/api/books/${bookId}/remove-from-cart`
  );
  return res.data;
};

export const clearCart = async () => {
  const res = await axiosInstance.delete("/api/books/clear-cart");
  return res.data;
};
