import {
  deleteAllNotifications as deleteAllNotificationsService,
  deleteNotification as deleteNotificationService,
  listNotifications as listNotificationsService,
  markAllNotificationsRead as markAllNotificationsReadService,
  markNotificationRead as markNotificationReadService,
} from "../services/notification.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listNotifications(req, res) {
  const data = await listNotificationsService(
    req.dbUser,
    req.validated.query,
  );

  return sendSuccess(res, {
    message: "Notifications fetched successfully",
    data,
  });
}

export async function markNotificationRead(req, res) {
  const notification = await markNotificationReadService(
    req.dbUser,
    req.validated.params.id,
  );

  return sendSuccess(res, {
    message: "Notification marked as read",
    data: notification,
  });
}

export async function markAllNotificationsRead(req, res) {
  const data = await markAllNotificationsReadService(req.dbUser);

  return sendSuccess(res, {
    message: "All notifications marked as read",
    data,
  });
}

export async function deleteNotification(req, res) {
  await deleteNotificationService(req.dbUser, req.validated.params.id);
  return res.status(204).send();
}

export async function deleteAllNotifications(req, res) {
  const data = await deleteAllNotificationsService(req.dbUser);

  return sendSuccess(res, {
    message: "All notifications deleted",
    data,
  });
}
