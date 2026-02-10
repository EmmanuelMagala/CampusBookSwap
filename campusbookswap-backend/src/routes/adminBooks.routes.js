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

// protect all admin book routes
router.use(authenticateToken, authorizeAdmin);

// 📚 books
router.get("/books", adminGetAllBooks);

router.get("/books/count", adminGetBooksCount);

// ➕ admin add book
router.post(
  "/books/addABook",
  upload.single("image"), // optional
  adminAddBook
);
router.get("/books/:bookId", adminGetBookById);

// 🔁 suspend / activate
router.patch("/books/:bookId/status", adminToggleBookStatus);

// ❌ delete
router.delete("/books/:bookId", adminDeleteBook);

export default router;
