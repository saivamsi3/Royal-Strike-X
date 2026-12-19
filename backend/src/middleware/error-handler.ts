/** Central error translator: turns thrown ApiErrors into the right HTTP status + JSON envelope; unexpected errors get a safe generic message. */ 
import { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/api-error";
import { env } from "../config/env";

/**
 * Central error handler. Converts ApiError into its status code and message;
 * unexpected errors return a safe generic message in production. Stack traces
 * and database details are never exposed to clients.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const isApiError = error instanceof ApiError;
  const statusCode = isApiError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : "Unknown server error";

  // Safe server-side diagnostics only — no credentials or connection strings.
  console.error(`[HTTP ${statusCode}] ${message}`);

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && env.nodeEnv === "production"
        ? "Internal server error"
        : message,
    ...(isApiError && error.details ? { errors: error.details } : {})
  });
};
