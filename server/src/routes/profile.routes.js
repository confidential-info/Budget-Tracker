import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { validate } from "../middleware/validate.js";
import { updateProfileSchema } from "../validators/profile.validator.js";
import {
  getProfile,
  updateProfile,
} from "../controllers/profile.controller.js";

const router = Router();

router.use(requireAuth, loadDbUser);

router.get("/", getProfile);
router.patch("/", validate({ body: updateProfileSchema }), updateProfile);

export default router;
