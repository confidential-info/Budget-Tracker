import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { validate } from "../middleware/validate.js";
import { dashboardQuerySchema } from "../validators/dashboard.validator.js";
import { getDashboard } from "../controllers/dashboard.controller.js";

const router = Router();

router.use(requireAuth, loadDbUser);

router.get("/", validate({ query: dashboardQuerySchema }), getDashboard);

export default router;
