import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { sendError } from "../utils/response.js";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 100, // 15 minutes
  limit: 300, // Maximum requests per IP address per window
  standardHeaders: true, // Send modern RateLimie-* headers
  legacyHeaders: false, // Don't send older X-RateLime-* headers
  skip: () => env.NODE_ENV === "test", // Disable rate limit checking for automated tests
  handler: (req, res) => {
    return sendError(res, {
      status: 429,
      message: "Too many requests. Please try again later.",
    });
  },
});
