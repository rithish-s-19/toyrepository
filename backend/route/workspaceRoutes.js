import express from "express";
import authenticate from "../middleware/authMiddleware.js";
import { getWorkspaceSnapshot } from "../controller/workspaceController.js";

const router = express.Router();

router.get("/", authenticate, getWorkspaceSnapshot);

export default router;
