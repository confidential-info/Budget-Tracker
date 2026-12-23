import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { sendError } from "../utils/response.js";

const DATABASE_ERRORS = {
  23505: { status: 409, message: "Resource already exists" },
  23503: { status: 409, message: "Related resource does not exist" },
  23502: { status: 400, message: "Missing required field" },
  23514: { status: 400, message: "Value violates a database constraint" },
  "22P02": { status: 400, message: "Invalid input value" },
};

function normalizeError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    const errors = error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));

    return new ApiError(400, "Validation failed", errors);
  }

  if (error?.type === "entity.parse.failed") {
    return new ApiError(400, "Invalid JSON body");
  }

  if (error?.type === "entity.too.large") {
    return new ApiError(413, "Request body is too large");
  }

  if (error?.status === 401 || error?.statusCode === 401) {
    return new ApiError(401, "Unauthorized");
  }

  if (error?.code && DATABASE_ERRORS[error.code]) {
    const mapped = DATABASE_ERRORS[error.code];
    return new ApiError(mapped.status, mapped.message);
  }

  return error;
}

export function errorHandler(error, req, res, next) {
  // If a response has already started, let Express handle it.
  if (res.headersSent) {
    return next(error);
  }

  const normalized = normalizeError(error);
  const isOperational = normalized instanceof ApiError;

  const status = isOperational ? normalized.statusCode : 500;
  const message = isOperational ? normalized.message : "Internal server error";
  const errors = isOperational ? normalized.errors : undefined;

  // Log unexpected failures with full details on the server only.
  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  return sendError(res, { status, message, errors });
}
