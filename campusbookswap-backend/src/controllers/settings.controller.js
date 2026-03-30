import pool from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import { getCloudinaryFileData } from "../utils/cloudinaryFile.js";
import { logger } from "../utils/logger.js";

// 1. Update Profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, bio } = req.body;
    let avatar_url;
    let cloudinary_public_id;

    if (req.file) {
      const userData = await pool.query("SELECT * FROM users WHERE id=$1", [
        userId,
      ]);
      if (userData.rows[0].cloudinary_public_id) {
        await cloudinary.v2.uploader.destroy(
          userData.rows[0].cloudinary_public_id,
        );
      }

      const fileData = getCloudinaryFileData(req.file);
      avatar_url = fileData.url;
      cloudinary_public_id = fileData.publicId;
    }

    const result = await pool.query(
      `UPDATE users 
       SET username = COALESCE($1, username),
           bio = COALESCE($2, bio),
           avatar_url = COALESCE($3, avatar_url),
           cloudinary_public_id = COALESCE($4, cloudinary_public_id)
       WHERE id = $5
       RETURNING id, username, email, avatar_url, bio;`,
      [username, bio, avatar_url, cloudinary_public_id, userId],
    );

    res.status(200).json({ message: "Profile updated", user: result.rows[0] });
  } catch (error) {
    logger.error("Error updating profile", error);
    res.status(500).json({ message: error.message });
  }
};

export const deleteAvatar = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      "SELECT avatar_url, cloudinary_public_id FROM users WHERE id = $1",
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const { cloudinary_public_id } = result.rows[0];

    if (cloudinary_public_id) {
      await cloudinary.v2.uploader.destroy(cloudinary_public_id);
    }

    await pool.query(
      `UPDATE users
       SET avatar_url = NULL,
           cloudinary_public_id = NULL
       WHERE id = $1`,
      [userId],
    );

    res.status(200).json({ message: "Avatar deleted successfully" });
  } catch (error) {
    logger.error("Error deleting avatar", error);
    res.status(500).json({ message: error.message });
  }
};

// 2. Change Email
export const changeEmail = async (req, res) => {
  return res.status(409).json({
    message: "Email is managed by Clerk. Update it through Clerk.",
    code: "CLERK_MANAGED_FIELD",
  });
};

export const changePassword = async (req, res) => {
  return res.status(409).json({
    message: "Password is managed by Clerk. Update it through Clerk.",
    code: "CLERK_MANAGED_FIELD",
  });
};

// src/controllers/settings.controller.js

// 4️⃣ Update preferences
export const updatePreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifications, dark_mode, language } = req.body;
    const privateProfile =
      typeof dark_mode === "boolean" ? dark_mode : undefined;

    const result = await pool.query(
      `UPDATE users 
       SET notifications = COALESCE($1, notifications),
           private_profile = COALESCE($2, private_profile), 
           language = COALESCE($3, language)
       WHERE id = $4
       RETURNING id, notifications, private_profile, language;`,
      [notifications, privateProfile, language, userId],
    );

    const preferences = result.rows[0];

    res.status(200).json({
      message: "Preferences updated successfully",
      preferences: {
        ...preferences,
        dark_mode: preferences.private_profile,
      },
    });
  } catch (error) {
    logger.error("Error updating preferences", error);
    res.status(500).json({ message: error.message });
  }
};

// 5️⃣ Get preferences
export const getPreferences = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT notifications, private_profile, language
       FROM users
       WHERE id = $1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const preferences = result.rows[0];

    res.status(200).json({
      ...preferences,
      dark_mode: preferences.private_profile,
    });
  } catch (error) {
    logger.error("Error fetching preferences", error);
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
      [userId],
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
    logger.error("Error fetching profile", error);
    res.status(500).json({ message: "Server error" });
  }
};
