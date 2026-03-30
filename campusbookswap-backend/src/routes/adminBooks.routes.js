import express from "express";
import {
  adminGetAllBooks,
  adminGetBookById,
  adminToggleBookStatus,
  adminDeleteBook,
  adminAddBook,
  adminGetBooksCount,
} from "../controllers/adminBooks.controller.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeAdmin } from "../middleware/adminMiddleware.js";
import upload from "../middleware/upload.js"; // 👈 Cloudinary middleware

const router = express.Router();

// 📚 books
router.get("/books", authenticateToken, authorizeAdmin, adminGetAllBooks);

router.get(
  "/books/count",
  authenticateToken,
  authorizeAdmin,
  adminGetBooksCount,
);

// ➕ admin add book
router.post(
  "/books/addABook",
  authenticateToken,
  authorizeAdmin,
  upload.single("image"), // optional
  adminAddBook,
);
router.get(
  "/books/:bookId",
  authenticateToken,
  authorizeAdmin,
  adminGetBookById,
);

// 🔁 suspend / activate
router.patch(
  "/books/:bookId/status",
  authenticateToken,
  authorizeAdmin,
  adminToggleBookStatus,
);

// ❌ delete
router.delete(
  "/books/:bookId",
  authenticateToken,
  authorizeAdmin,
  adminDeleteBook,
);

export default router;
