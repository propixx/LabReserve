import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFound } from "./middleware/error.js";
import { authRouter } from "./routes/authRoutes.js";
import { bookingRouter } from "./routes/bookingRoutes.js";
import { dashboardRouter } from "./routes/dashboardRoutes.js";
import { equipmentRouter } from "./routes/equipmentRoutes.js";
import { maintenanceRouter } from "./routes/maintenanceRoutes.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(cookieParser());
  if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

  app.get("/api/health", (_req, res) => res.json({ success: true, data: { status: "ok", service: "labreserve-api" } }));
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: "draft-8" }), authRouter);
  app.use("/api/equipment", equipmentRouter);
  app.use("/api/bookings", bookingRouter);
  app.use("/api/maintenance", maintenanceRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
