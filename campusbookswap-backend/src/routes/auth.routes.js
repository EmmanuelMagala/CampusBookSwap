import express from "express";
import {
  loginUser,
  signupUser,
  getMe,
} from "../controllers/auth.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.get("/me", authenticateToken, getMe);

export default router;

