import mongoose from "mongoose";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let details = error.details;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed";
    details = Object.values(error.errors).map((item) => item.message);
  }
  if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${error.path}`;
  }
  if (error?.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
    details = error.keyValue;
  }
  if (error instanceof multer.MulterError) {
    statusCode = 400;
    message = error.code === "LIMIT_FILE_SIZE" ? "Image must be smaller than 5 MB" : error.message;
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== "test") console.error(error);

  res.status(statusCode).json({
    success: false,
    error: { message, ...(details ? { details } : {}) }
  });
}
