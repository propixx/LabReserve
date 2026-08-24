import { Router } from "express";
import { cancelBooking, createBooking, listBookings, listMyBookings, reviewBooking } from "../controllers/bookingController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const bookingRouter = Router();
bookingRouter.use(authenticate);
bookingRouter.get("/mine", asyncHandler(listMyBookings));
bookingRouter.get("/", authorize("admin"), asyncHandler(listBookings));
bookingRouter.post("/", asyncHandler(createBooking));
bookingRouter.patch("/:id/review", authorize("admin"), asyncHandler(reviewBooking));
bookingRouter.patch("/:id/cancel", asyncHandler(cancelBooking));
