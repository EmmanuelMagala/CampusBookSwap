import { clerkClient, getAuth } from "@clerk/express";
import pool from "../config/db.js";
import { logger } from "../utils/logger.js";

const normalizeRole = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const normalizedValue = value.trim().toLowerCase();

  return normalizedValue || null;
};

export const authorizeAdmin = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await clerkClient.users.getUser(userId);
    const clerkRole = normalizeRole(user.publicMetadata?.role);
    const dbRole = normalizeRole(req.user?.role);
    const resolvedRole =
      clerkRole === "admin" || dbRole === "admin"
        ? "admin"
        : (clerkRole ?? dbRole);

    if (resolvedRole !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    if (req.user) {
      req.user.role = resolvedRole;

      if (clerkRole === "admin" && dbRole !== "admin" && req.user.id) {
        await pool.query("UPDATE users SET role = $1 WHERE id = $2", [
          "admin",
          req.user.id,
        ]);
      }
    }

    next();
  } catch (err) {
    logger.error("authorizeAdmin error", err);
    res.status(500).json({ message: "Auth check failed" });
  }
};
