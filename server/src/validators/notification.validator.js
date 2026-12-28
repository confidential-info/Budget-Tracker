import { z } from "zod";

export const listNotificationQuerySchema = z
  .object({
    unreadOnly: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const notificationIdParamsSchema = z
  .object({
    id: z.coerce
      .number()
      .int("Notification ID must be an integer")
      .positive("Notification ID must be positive"),
  })
  .strict();
