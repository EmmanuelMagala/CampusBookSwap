import express from "express";
import {
  adminGetAllGroups,
  adminGetGroupMembers,
  adminGetGroupMessages,
  adminGetAllGroupMessages,
  adminGetGroupCount,
} from "../controllers/adminGroups.controller.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeAdmin } from "../middleware/adminMiddleware.js";

const router = express.Router();

router.get("/groups", authenticateToken, authorizeAdmin, adminGetAllGroups);
// router.delete("/groups/:groupId", adminDeleteGroup);
router.get(
  "/groups/:groupId/members",
  authenticateToken,
  authorizeAdmin,
  adminGetGroupMembers,
);
router.get(
  "/groups/:groupId/messages",
  authenticateToken,
  authorizeAdmin,
  adminGetGroupMessages,
);
router.get(
  "/stats/groups-count",
  authenticateToken,
  authorizeAdmin,
  adminGetGroupCount,
);

export default router;
