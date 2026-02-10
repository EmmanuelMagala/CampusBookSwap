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

router.use(authenticateToken, authorizeAdmin);

router.get("/groups", adminGetAllGroups);
// router.delete("/groups/:groupId", adminDeleteGroup);
router.get("/groups/:groupId/members", adminGetGroupMembers);
router.get("/groups/:groupId/messages", adminGetGroupMessages);
router.get("/stats/groups-count", adminGetGroupCount);

export default router;
