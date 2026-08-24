import { Router } from "express";
import { dashboardSummary } from "../controllers/dashboardController.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboardRouter = Router();
dashboardRouter.get("/summary", authenticate, asyncHandler(dashboardSummary));
