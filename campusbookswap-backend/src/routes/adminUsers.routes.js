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

router.use(authenticateToken, authorizeAdmin);

router.get("/users", getAllUsers);
router.get("/users/:userId", getUserById);
router.post("/users/create-user", createUserByAdmin);
router.patch("/users/:userId/status", toggleUserSuspension);
router.delete("/users/:userId", deleteUser);
router.get("/stats/users-count", getUserCount);

export default router;
