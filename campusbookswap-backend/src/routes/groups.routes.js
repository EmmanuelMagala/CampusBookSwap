import express from "express";
import {
  createGroup,
  getAllGroups,
  joinGroup,
  getMyGroups,
  getGroupMembers,
  removeMemberFromGroup,
  leaveGroup,
  // IMPORT THE NEW FUNCTIONS
  getGroupMessages,
  sendGroupMessage,
} from "../controllers/groups.controller.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Group Management
router.post("/create", authenticateToken, createGroup);
router.get("/", authenticateToken, getAllGroups);
router.post("/join/:groupId", authenticateToken, joinGroup);
router.get("/my", authenticateToken, getMyGroups);

// Member Management
router.get("/:groupId/members", authenticateToken, getGroupMembers);
router.delete("/:groupId/members/:memberId", authenticateToken, removeMemberFromGroup);
router.delete("/:groupId/leave", authenticateToken, leaveGroup);

// --- MESSAGING ROUTES (These were missing!) ---
router.get("/:groupId/messages", authenticateToken, getGroupMessages);
router.post("/:groupId/messages", authenticateToken, sendGroupMessage);

export default router;
