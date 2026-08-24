import { Router } from "express";
import { createTicket, listTickets, updateTicket } from "../controllers/maintenanceController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const maintenanceRouter = Router();
maintenanceRouter.use(authenticate);
maintenanceRouter.get("/", asyncHandler(listTickets));
maintenanceRouter.post("/", asyncHandler(createTicket));
maintenanceRouter.patch("/:id", authorize("admin"), asyncHandler(updateTicket));
