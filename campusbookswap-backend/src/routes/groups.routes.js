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
import { checkUserActive } from "../middleware/checkUserActive.js";

const router = express.Router();

router.use(authenticateToken, checkUserActive);

// Group Management
router.post("/create", createGroup);
router.get("/", getAllGroups);
router.post("/join/:groupId", joinGroup);
router.get("/my", getMyGroups);

// Member Management
router.get("/:groupId/members", getGroupMembers);
router.delete("/:groupId/members/:memberId", removeMemberFromGroup);
router.delete("/:groupId/leave", leaveGroup);

// --- MESSAGING ROUTES (These were missing!) ---
router.get("/:groupId/messages", getGroupMessages);
router.post("/:groupId/messages", sendGroupMessage);

export default router;
