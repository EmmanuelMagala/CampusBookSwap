import express from "express";
import {
  getAllUsers,
  getUserById,
  toggleUserSuspension,
  deleteUser,
  createUserByAdmin,
  getUserCount,
} from "../controllers/adminUsers.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/users", authenticateToken, authorizeAdmin, getAllUsers);
router.get("/users/:userId", authenticateToken, authorizeAdmin, getUserById);
router.post(
  "/users/create-user",
  authenticateToken,
  authorizeAdmin,
  createUserByAdmin,
);
router.patch(
  "/users/:userId/status",
  authenticateToken,
  authorizeAdmin,
  toggleUserSuspension,
);
router.delete("/users/:userId", authenticateToken, authorizeAdmin, deleteUser);
router.get(
  "/stats/users-count",
  authenticateToken,
  authorizeAdmin,
  getUserCount,
);

export default router;
