import { and, count, desc, eq } from "drizzle-orm";
import { Notifications } from "../db/schema.js";
import { db } from "../db/index.js";
import { ApiError } from "../utils/ApiError.js";

export async function createNotification(
  dbUser,
  { title, message, type = "General", metadata = {} },
) {
  const [notification] = await db
    .insert(Notifications)
    .values({
      userId: dbUser.id,
      title,
      message,
      type,
      metadata,
    })
    .returning();
  return notification;
}

export async function createBudgetLimitNotification(
  dbUser,
  { budget, spent, expenseId },
) {
  return createNotification(dbUser, {
    title: "Budget limit exceeded",
    message: `Your "${budget.name}" budget has gone over its limt: ₹${spent.toLocaleString("end-IN")} spend of ₹${budget.amount.toLocaleString("end-IN")}`,
    type: "budget_alert",
    metadata: {
      budgetId: budget.id,
      budgetName: budget.name,
      budgetAmount: budget.amount,
      spent,
      ...(expenseId !== undefined ? { expenseId } : {}),
    },
  });
}

export async function listNotifications(
  dbUser,
  { unreadOnly, limit = 20, offset = 0 } = {},
) {
  const conditions = [eq(Notifications.userId, dbUser.id)];

  if (unreadOnly) {
    conditions.push(eq(Notifications.isRead, false));
  }

  const notificationsQuery = db
    .select()
    .from(Notifications)
    .where(and(...conditions))
    .orderBy(desc(Notifications.createdAt), desc(Notifications.id))
    .limit(limit)
    .offset(offset);

  const unreadCountQuery = db
    .select({ count: count() })
    .from(Notifications)
    .where(
      and(eq(Notifications.userId, dbUser.id), eq(Notifications.isRead, false)),
    );

  const [items, unreadCountRows] = await db.batch([
    notificationsQuery,
    unreadCountQuery,
  ]);

  return {
    items,
    unreadCount: Number(unreadCountRows[0]?.count ?? 0),
  };
}

export async function markNotificationRead(dbUser, id) {
  const [existing] = await db
    .select()
    .from(Notifications)
    .where(and(eq(Notifications.id, id), eq(Notifications.userId, dbUser.id)))
    .limit(1);

  if (!existing) {
    throw new ApiError(404, "Notification not found");
  }

  // Idempotent: keep the original readAt timestamp if already read.
  if (existing.isRead) {
    return existing;
  }

  const [updated] = await db
    .update(Notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(and(eq(Notifications.id, id), eq(Notifications.userId, dbUser.id)))
    .returning();

  return updated;
}

export async function markAllNotificationsRead(dbUser) {
  const updated = await db
    .update(Notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(
      and(eq(Notifications.userId, dbUser.id), eq(Notifications.isRead, false)),
    )
    .returning({ id: Notifications.id });

  return { updatedCount: updated.length };
}

export async function deleteNotification(dbUser, id) {
  const deleted = await db
    .delete(Notifications)
    .where(and(eq(Notifications.id, id), eq(Notifications.userId, dbUser.id)))
    .returning({ id: Notifications.id });

  if (deleted.length === 0) {
    throw new ApiError(404, "Notification not found");
  }
}

export async function deleteAllNotifications(dbUser) {
  const deleted = await db
    .delete(Notifications)
    .where(eq(Notifications.userId, dbUser.id))
    .returning({ id: Notifications.id });

  return { deletedCount: deleted.length };
}
