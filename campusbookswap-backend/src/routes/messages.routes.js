import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  sendPrivateMessage,
  sendGroupMessage,
  getPrivateMessages,
  getGroupMessages,
  verifyUserByEmail,
  getConversations,
} from "../controllers/messages.controller.js";

const router = express.Router();

// Verify user by email
router.get("/verify-user/:email", authenticateToken, verifyUserByEmail);

// Get all conversations
router.get("/conversations", authenticateToken, getConversations);

// Private messages
router.post("/private", authenticateToken, sendPrivateMessage);
router.get("/private/:receiverId", authenticateToken, getPrivateMessages);

// Group messages
router.post("/group/:groupId", authenticateToken, sendGroupMessage);
router.get("/group/:groupId", authenticateToken, getGroupMessages);

export default router;
