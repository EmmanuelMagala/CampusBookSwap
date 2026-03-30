import pool from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { getCloudinaryFileData } from "../utils/cloudinaryFile.js";
import { logger } from "../utils/logger.js";

/**
 * ADMIN: Add a new book
 * Admin can:
 *  - upload image (Cloudinary via middleware)
 *  - OR paste image_url manually
 *  - assign book to any user (user_id)
 */
export const adminAddBook = async (req, res) => {
  try {
    const adminId = req.user.id; // 🔐 from JWT

    const {
      title,
      author,
      description,
      price,
      condition,
      category,
      image_url, // optional pasted image
    } = req.body;

    // ✅ validation
    if (!title || !author || !price) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // ✅ image handling
    const fileData = getCloudinaryFileData(req.file);
    const finalImageUrl = fileData.url || image_url || null;
    const cloudinary_public_id = fileData.publicId;

    const query = `
      INSERT INTO books (
        user_id,
        title,
        author,
        description,
        price,
        condition,
        category,
        image_url,
        cloudinary_public_id,
        is_active
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)
      RETURNING *
    `;

    const values = [
      adminId, // 👈 ADMIN IS OWNER
      title,
      author,
      description || null,
      price,
      condition || null,
      category || null,
      finalImageUrl,
      cloudinary_public_id,
    ];

    const { rows } = await pool.query(query, values);

    res.status(201).json({
      message: "Book added by admin",
      book: rows[0],
    });
  } catch (error) {
    logger.error("Admin add book error", error);
    res.status(500).json({ message: "Server error" });
  }
};

//getting the details of a single book
export const adminGetBookById = async (req, res) => {
  const { bookId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT 
        b.*,
        u.username AS owner_username,
        u.email AS owner_email
      FROM books b
      JOIN users u ON u.id = b.user_id
      WHERE b.id = $1
      `,
      [bookId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    logger.error("Admin get book error", error);
    res.status(500).json({ message: "Server error" });
  }
};

//suspend or  unsuspend a book
export const adminToggleBookStatus = async (req, res) => {
  const { bookId } = req.params;
  const { is_active, admin_note } = req.body;

  try {
    const result = await pool.query(
      `
      UPDATE books
      SET is_active = $1,
          admin_note = $2
      WHERE id = $3
      RETURNING id, is_active, admin_note
      `,
      [is_active, admin_note || null, bookId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({
      message: is_active
        ? "Book activated successfully"
        : "Book suspended successfully",
      book: result.rows[0],
    });
  } catch (error) {
    logger.error("Admin toggle book error", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 📊 Get total number of books (admin)
export const adminGetBooksCount = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT COUNT(*)::int AS total_books
      FROM books
    `);

    res.json({ total_books: result.rows[0].total_books });
  } catch (error) {
    logger.error("Admin get books count error", error);
    res.status(500).json({ message: "Server error" });
  }
};

//delete a book
export const adminDeleteBook = async (req, res) => {
  const { bookId } = req.params;

  try {
    const existing = await pool.query(
      "SELECT id, cloudinary_public_id FROM books WHERE id = $1",
      [bookId],
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    const { cloudinary_public_id } = existing.rows[0];

    if (cloudinary_public_id) {
      await cloudinary.v2.uploader.destroy(cloudinary_public_id);
    }

    await pool.query("DELETE FROM books WHERE id = $1", [bookId]);

    res.json({ message: "Book deleted permanently" });
  } catch (error) {
    logger.error("Admin delete book error", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all books (Admin)
export const adminGetAllBooks = async (req, res) => {
  try {
    const query = `
      SELECT
        b.*,
        u.username AS owner_username,
        u.email AS owner_email
      FROM books b
      JOIN users u ON u.id = b.user_id
      ORDER BY b.created_at DESC
    `;

    const { rows } = await pool.query(query);

    return res.status(200).json(rows);
  } catch (error) {
    logger.error("Admin get all books error", error);

    return res.status(500).json({
      message: "Failed to fetch books",
    });
  }
};
