import express from "express";
import { handleClerkWebhook } from "../controllers/clerkWebhooks.controller.js";

const router = express.Router();

router.post("/clerk", express.raw({ type: "*/*" }), handleClerkWebhook);

export default router;
