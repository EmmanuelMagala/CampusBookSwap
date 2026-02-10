import bcrypt from "bcrypt";
import pool from "../config/db.js";

// CREATE USER BY ADMIN
export const createUserByAdmin = async (req, res) => {
  const { username, email, password, role = "user" } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (username, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, role`,
      [username, email, hashedPassword, role]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Create user error:", err);
    res.status(500).json({ message: "Failed to create user" });
  }
};

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const users = await pool.query(
      `SELECT id, username, email, role, is_active, created_at
       FROM users
       ORDER BY created_at DESC`
    );

    res.json(users.rows);
  } catch (err) {
    console.error("Get users error:", err);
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
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Get user error:", err);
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

    const result = await pool.query(
      `DELETE FROM users WHERE id = $1 RETURNING id`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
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
      [is_active, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: `User ${is_active ? "activated" : "suspended"} successfully`,
      user: result.rows[0],
    });
  } catch (err) {
    console.error("Toggle user error:", err);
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
    console.log(result.rows[0]);
  } catch (err) {
    console.error("Get user count error:", err);
    res.status(500).json({ message: "Failed to fetch user count" });
  }
};
