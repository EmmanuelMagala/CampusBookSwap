import pool from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt.js"; // Ensure this path is correct

// 1. Update Profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, bio } = req.body;
    let avatar_url;
    let public_id;

    if (req.file) {
      const userData = await pool.query("SELECT * FROM users WHERE id=$1", [userId]);
      if (userData.rows[0].public_id) {
        await cloudinary.uploader.destroy(userData.rows[0].public_id);
      }
      avatar_url = req.file.path;
      public_id = req.file.filename;
    }

    const result = await pool.query(
      `UPDATE users 
       SET username = COALESCE($1, username),
           bio = COALESCE($2, bio),
           avatar_url = COALESCE($3, avatar_url),
           public_id = COALESCE($4, public_id)
       WHERE id = $5
       RETURNING id, username, email, avatar_url, bio;`,
      [username, bio, avatar_url, public_id, userId]
    );

    res.status(200).json({ message: "Profile updated", user: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 2. Change Email
export const changeEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { new_email } = req.body;

    const result = await pool.query(
      "UPDATE users SET email = $1 WHERE id = $2 RETURNING id, username, email;",
      [new_email, userId]
    );

    res.status(200).json({ message: "Email updated", user: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// 3. Change Password (FIXED)
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { current_password, new_password } = req.body;

    // Get user details
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [userId]);
    const user = result.rows[0];

    // Verify old password
    const isMatch = await bcrypt.compare(current_password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Incorrect current password" });

    // Hash new password
    const hashed = await bcrypt.hash(new_password, 10);

    // Update password in DB
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashed, userId]);

    // 🟢 GENERATE NEW TOKEN so user isn't logged out
    const newToken = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({ 
      message: "Password updated successfully", 
      token: newToken 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// src/controllers/settings.controller.js

// 4️⃣ Update preferences (Notifications & Dark Mode)
export const updatePreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    // Changed private_profile -> dark_mode
    const { notifications, dark_mode, language } = req.body; 

    const result = await pool.query(
      `UPDATE users 
       SET notifications = COALESCE($1, notifications),
           dark_mode = COALESCE($2, dark_mode), 
           language = COALESCE($3, language)
       WHERE id = $4
       RETURNING id, notifications, dark_mode, language;`,
      [notifications, dark_mode, language, userId]
    );

    res.status(200).json({
      message: "Preferences updated successfully",
      preferences: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating preferences:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// 5️⃣ Get preferences
export const getPreferences = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT notifications, dark_mode, language
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching preferences:", error.message);
    res.status(500).json({ message: error.message });
  }
};
// ✅ 6. Get Profile (This is the missing function!)
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fetch user details from the database
    const result = await pool.query(
      "SELECT id, username, email, bio, avatar_url FROM users WHERE id = $1",
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    // Map 'avatar_url' to 'avatar' so the frontend handles it easily
    const user = result.rows[0];
    res.status(200).json({
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatar: user.avatar_url, // Frontend expects 'avatar', DB has 'avatar_url'
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

