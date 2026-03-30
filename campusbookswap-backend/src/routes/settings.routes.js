import express from "express";
import {
  getProfile,
  updateProfile,
  deleteAvatar,
  changeEmail,
  changePassword,
  updatePreferences,
  getPreferences,
} from "../controllers/settings.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();
router.get("/profile", authenticateToken, getProfile);
router.put(
  "/profile",
  authenticateToken,
  upload.single("avatar"),
  updateProfile,
);
router.delete("/avatar", authenticateToken, deleteAvatar);
router.put("/email", authenticateToken, changeEmail);
router.put("/password", authenticateToken, changePassword);
router.get("/preferences", authenticateToken, getPreferences);
router.put("/preferences", authenticateToken, updatePreferences);

export default router;
