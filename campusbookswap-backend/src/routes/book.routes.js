// src/routes/book.routes.js
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { checkUserActive } from "../middleware/checkUserActive.js";
import upload from "../middleware/upload.js";
import {
  addBook,
  getAllBooks,
  getUserBooks,
  updateBook,
  deleteBook,
  markBookExchanged,
  markBookAsAvailable,
  getBookDetails,
  toggleLike,
  addComment,
  getComments,
  addToCart,
  likeBook,
  unlikeBook,
  removeFromCart,
  getCartItems,
  clearCart,
  searchBooks,
  searchUserBooks,
} from "../controllers/book.controller.js";

const router = express.Router();

// --- 1. FIXED PATHS (Must be first to avoid conflicts with /:id) ---

// CART ROUTES (GET and DELETE)
// If '/get-cart' or '/clear-cart' were placed after '/:id', they would be interpreted as the book ID.
router.get("/get-cart", authenticateToken, checkUserActive, getCartItems);
router.delete("/clear-cart", authenticateToken, checkUserActive, clearCart);

// OTHER FIXED PATHS
router.get("/all", getAllBooks);
router.get("/my-books", authenticateToken, checkUserActive, getUserBooks);
router.get("/search", checkUserActive, searchBooks);
router.get(
  "/my-books/search",
  authenticateToken,
  checkUserActive,
  searchUserBooks
);

// --- 2. DYNAMIC PATHS THAT DON'T CONFLICT WITH OTHER DYNAMIC PATHS ---
// These are routes that use /:id followed by a specific, fixed path segment (e.g., /:id/like)

// BOOK LIKING/COMMENTING/CART MODIFICATION
// router.post("/:id/like", authenticateToken, toggleLike); // auth: toggle like (Keep only one route if toggleLike is used)
router.post("/:id/like", authenticateToken, checkUserActive, likeBook);
router.delete("/:id/like", authenticateToken, checkUserActive, unlikeBook);

router.get("/:id/comments", getComments); // public (or auth)
router.post("/:id/comments", authenticateToken, checkUserActive, addComment); // auth
router.post("/:id/add-to-cart", authenticateToken, checkUserActive, addToCart); // auth
router.delete(
  "/:id/remove-from-cart",
  authenticateToken,
  checkUserActive,
  removeFromCart
); // auth

// BOOK STATUS UPDATES
router.put(
  "/:id/mark-exchanged",
  authenticateToken,
  checkUserActive,
  markBookExchanged
);
router.put(
  "/:id/mark-available",
  authenticateToken,
  checkUserActive,
  markBookAsAvailable
);

// --- 3. BASIC CRUD ROUTES (Last, as they only use /:id) ---

// BOOK CREATION
router.post("/add", authenticateToken, upload.single("image"), addBook);

// BOOK DETAIL / UPDATE / DELETE
router.put(
  "/:id",
  authenticateToken,
  checkUserActive,
  upload.single("image"),
  updateBook
);
router.delete("/:id", authenticateToken, checkUserActive, deleteBook);
router.get("/:id", getBookDetails); // public (Book Details, expects an integer ID)

export default router;

