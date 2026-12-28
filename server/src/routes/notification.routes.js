import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { loadDbUser } from "../middleware/loadDbUser.js";
import { validate } from "../middleware/validate.js";
import {
  listNotificationQuerySchema,
  notificationIdParamsSchema,
} from "../validators/notification.validator.js";
import {
  deleteAllNotifications,
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notification.controller.js";

const router = Router();

router.use(requireAuth, loadDbUser);

router.get(
  "/",
  validate({ query: listNotificationQuerySchema }),
  listNotifications,
);

// Static paths before /:id paths
router.patch("/read-all", markAllNotificationsRead);
router.delete("/", deleteAllNotifications);

router.patch(
  "/:id/read",
  validate({ params: notificationIdParamsSchema }),
  markNotificationRead,
);

router.delete(
  "/:id",
  validate({ params: notificationIdParamsSchema }),
  deleteNotification,
);

export default router;
