import api from "./axios";

/**
 * GET all books (admin)
 */
export const getAdminBooks = async () => {
  const res = await api.get("/admin-books/books");
  return res.data;
};

/**
 * GET single book details (admin)
 */
export const getAdminBookById = async (bookId) => {
  const res = await api.get(`/admin-books/books/${bookId}`);
  return res.data;
};

/**
 * ADMIN add a new book
 * Supports:
 *  - multipart/form-data (image upload)
 *  - JSON (image_url pasted)
 */
export const adminAddBook = async (data) => {
  const isFormData = data instanceof FormData;

  const res = await api.post("/admin-books/books/AddABook", data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : {},
  });

  return res.data;
};

/**
 * Suspend / activate a book
 */
export const toggleBookStatus = async ({ bookId, is_active, admin_note }) => {
  const res = await api.patch(`/admin-books/books/${bookId}/status`, {
    is_active,
    admin_note,
  });
  return res.data;
};

/**
 * Delete a book
 */
export const deleteBook = async (bookId) => {
  const res = await api.delete(`/admin-books/books/${bookId}`);
  return res.data;
};

// 📊 Get total books count
export const getAdminBooksCount = async () => {
  const res = await api.get("/admin-books/books/count");
  return res.data;
};
