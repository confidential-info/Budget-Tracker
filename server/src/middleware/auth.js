import { getAuth } from "@clerk/express";
import { ApiError } from "../utils/ApiError.js";

export function requireAuth(request, response, next) {
  const auth = getAuth(request);
  if (!auth?.isAuthenticated || !auth.userId) {
    return next(new ApiError(401, "Unauthorized"));
  }
  request.userId = auth.userId;
  next();
}
