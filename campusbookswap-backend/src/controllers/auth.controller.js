import { logger } from "../utils/logger.js";

export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    return res.json({
      id: req.user.id,
      clerk_user_id: req.user.clerk_user_id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      is_active: req.user.is_active,
      avatar_url: req.user.avatar_url,
      bio: req.user.bio,
    });
  } catch (error) {
    logger.error("Get me error", error);
    return res.status(500).json({ message: "Server error" });
  }
};
