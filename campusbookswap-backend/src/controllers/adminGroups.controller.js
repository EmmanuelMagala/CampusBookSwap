import pool from "../config/db.js";
import { logger } from "../utils/logger.js";

export const adminGetAllGroups = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const result = await pool.query(
      `SELECT g.*, u.username AS creator_username, u.email AS creator_email
       FROM groups g
       JOIN users u ON g.created_by = u.id
       ORDER BY g.created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Admin get all groups error", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminGetGroupMembers = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT 
        u.id,
        u.username,
        u.email,
        gm.joined_at
      FROM group_members gm
      JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
      ORDER BY gm.joined_at ASC
      `,
      [groupId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Admin get group members error", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminGetGroupMessages = async (req, res) => {
  const { groupId } = req.params;

  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const result = await pool.query(
      `SELECT 
          m.id,
          m.content,
          m.created_at,
          u.id AS sender_id,
          u.username AS sender_username,
          u.email AS sender_email
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.group_id = $1
       ORDER BY m.created_at ASC`,
      [groupId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Admin get group messages error", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminGetAllGroupMessages = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const result = await pool.query(
      `SELECT 
          m.id,
          m.content,
          m.created_at,
          g.id AS group_id,
          g.name AS group_name,
          u.id AS sender_id,
          u.username AS sender_username,
          u.email AS sender_email
       FROM messages m
       JOIN groups g ON m.group_id = g.id
       JOIN users u ON m.sender_id = u.id
       ORDER BY m.created_at DESC`
    );

    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Admin get all messages error", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminGetGroupCount = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT COUNT(*) AS total_groups FROM groups"
    );

    res.status(200).json({
      totalGroups: Number(result.rows[0].total_groups),
    });
  } catch (error) {
    logger.error("Admin get group count error", error);
    res.status(500).json({ message: "Server error" });
  }
};
