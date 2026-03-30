export const checkUserActive = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "User not authenticated" });
  }

  if (!req.user.is_active) {
    return res.status(403).json({
      suspended: true,
      code: "ACCOUNT_SUSPENDED",
      message: "Your account has been suspended. Contact admin.",
    });
  }

  next();
};
