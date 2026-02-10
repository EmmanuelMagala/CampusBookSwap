import pool from "../config/db.js";

export const checkUserActive = async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT is_active FROM users WHERE id = $1",
      [req.user.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (!user.is_active) {
      return res.status(403).json({
        suspended: true, // 🔑 IMPORTANT
        code: "ACCOUNT_SUSPENDED",
        message: "Your account has been suspended. Contact admin.",
      });
    }

    next();
  } catch (error) {
    console.error("User activity check failed:", error);
    res.status(500).json({ message: "Server error" });
  }
};
