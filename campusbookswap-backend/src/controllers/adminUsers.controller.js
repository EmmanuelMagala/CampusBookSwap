import pool from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { logger } from "../utils/logger.js";

// CREATE USER BY ADMIN
export const createUserByAdmin = async (req, res) => {
  return res.status(409).json({
    message:
      "User creation is managed by Clerk. Create users through Clerk and let the webhook sync them into the database.",
    code: "CLERK_MANAGED_USER_CREATION",
  });
};

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const users = await pool.query(
      `SELECT id, username, email, role, is_active, created_at
       FROM users
       ORDER BY created_at DESC`,
    );

    res.json(users.rows);
  } catch (err) {
    logger.error("Get users error", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// GET USER BY ID
export const getUserById = async (req, res) => {
  const { userId } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, username, email, role, is_active, created_at
       FROM users WHERE id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    logger.error("Get user error", err);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

// DELETE USER
export const deleteUser = async (req, res) => {
  const { userId } = req.params;

  try {
    if (req.user.id === Number(userId)) {
      return res.status(400).json({
        message: "You cannot delete your own account",
      });
    }

    const userResult = await pool.query(
      `SELECT id, cloudinary_public_id FROM users WHERE id = $1`,
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const bookImagesResult = await pool.query(
      `SELECT cloudinary_public_id
       FROM books
       WHERE user_id = $1 AND cloudinary_public_id IS NOT NULL`,
      [userId],
    );

    const cloudinaryIds = [
      userResult.rows[0].cloudinary_public_id,
      ...bookImagesResult.rows.map((row) => row.cloudinary_public_id),
    ].filter(Boolean);

    for (const cloudinaryId of new Set(cloudinaryIds)) {
      await cloudinary.v2.uploader.destroy(cloudinaryId);
    }

    await pool.query(`DELETE FROM users WHERE id = $1`, [userId]);

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    logger.error("Delete user error", err);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// SUSPEND / ACTIVATE USER
export const toggleUserSuspension = async (req, res) => {
  const { userId } = req.params;
  const { is_active } = req.body;

  try {
    if (req.user.id === Number(userId)) {
      return res.status(400).json({
        message: "You cannot suspend your own account",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET is_active = $1
       WHERE id = $2
       RETURNING id, is_active`,
      [is_active, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: `User ${is_active ? "activated" : "suspended"} successfully`,
      user: result.rows[0],
    });
  } catch (err) {
    logger.error("Toggle user error", err);
    res.status(500).json({ message: "Failed to update user status" });
  }
};

//userCount
export const getUserCount = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT COUNT(*)::int AS total_users
      FROM users
    `);

    res.json(result.rows[0]);
  } catch (err) {
    logger.error("Get user count error", err);
    res.status(500).json({ message: "Failed to fetch user count" });
  }
};
