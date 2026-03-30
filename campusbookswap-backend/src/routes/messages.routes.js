import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { checkUserActive } from "../middleware/checkUserActive.js";
import {
  sendPrivateMessage,
  sendGroupMessage,
  getPrivateMessages,
  getGroupMessages,
  verifyUserByEmail,
  getConversations,
} from "../controllers/messages.controller.js";

const router = express.Router();

router.use(authenticateToken, checkUserActive);

// Verify user by email
router.get("/verify-user/:email", verifyUserByEmail);

// Get all conversations
router.get("/conversations", getConversations);

// Private messages
router.post("/private", sendPrivateMessage);
router.get("/private/:receiverId", getPrivateMessages);

// Group messages
router.post("/group/:groupId", sendGroupMessage);
router.get("/group/:groupId", getGroupMessages);

export default router;
