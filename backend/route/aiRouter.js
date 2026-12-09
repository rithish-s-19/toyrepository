import express from "express";
import { askAssistant } from "../controller/aiController.js";
import authenticate from "../middleware/authMiddleware.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";
import sanitizeBody from "../middleware/validateSchema.js";

const router = express.Router();

router.post("/chat", authenticate, aiRateLimiter, sanitizeBody(["message"]), askAssistant);

export default router;
