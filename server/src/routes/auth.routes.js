import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { sendSuccess } from "../utils/response.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { serializeProfile } from "../services/users.service.js";

const router = Router();

router.get("/me", requireAuth, (req, res) => {
  return sendSuccess(res, {
    message: "Authenticated user",
    data: {
      userId: req.userId,
    },
  });
});

router.post("/sync", requireAuth, loadDbUser, (req, res) => {
  return sendSuccess(res, {
    message: "User synced successfully",
    data: {
      ...serializeProfile(req.dbUser),
      clerkUserId: req.dbUser.clerkUserId,
    },
  });
});

export default router;
