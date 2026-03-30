import { getAuth, requireAuth } from "@clerk/express";
import pool from "../config/db.js";
import { logger } from "../utils/logger.js";

const requireClerkAuth = requireAuth();

const attachCurrentUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const result = await pool.query(
      `SELECT id, clerk_user_id, username, email, role, is_active, avatar_url, bio,
              notifications, private_profile, language, created_at
       FROM users
       WHERE clerk_user_id = $1
       LIMIT 1`,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Authenticated user is not synced yet. Try again shortly.",
        code: "USER_NOT_SYNCED",
      });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    logger.error("Clerk auth lookup failed", error);
    res.status(500).json({ message: "Failed to authenticate user" });
  }
};

export const authenticateToken = [requireClerkAuth, attachCurrentUser];

export const getUserId = (req) => getAuth(req).userId;

export { getAuth };
