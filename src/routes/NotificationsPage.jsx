import { useEffect, useState } from "react";

//Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";

//HeroIcon Import
import {
  ArrowPathIcon,
  BellAlertIcon,
  BellIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

//Pop-Up Import
import { toast } from "react-toastify";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";
import { notifyNotificationsUpdated } from "../utils/notifications";

const PAGE_SIZE = 20;

const TYPE_BADGE_CLASS = {
  budget_alert:
    "border-alert-danger-border bg-alert-danger-bg text-alert-danger-text",
  system: "border-line-primary bg-surface-accent text-content-accent-strong",
};

const DEFAULT_TYPE_BADGE_CLASS =
  "border-line-primary bg-surface-control text-content-secondary";

function formatNotificationTime(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTypeLabel(type) {
  if (!type) return "General";

  return String(type)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function NotificationsPage() {
  const request = useApi();
  const { user } = useUser();
  const userId = user?.id;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [pendingItem, setPendingItem] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let ignore = false;

    const loadNotifications = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: "0",
        });

        if (filter === "unread") {
          params.set("unreadOnly", "true");
        }

        const data = await request(
          `/api/v1/notifications?${params.toString()}`,
        );

        if (ignore) return;

        const items = data?.items ?? [];

        setNotifications(items);
        setUnreadCount(Number(data?.unreadCount ?? 0));
        setHasMore(items.length === PAGE_SIZE);
      } catch (err) {
        if (ignore) return;

        setLoadError(err);
        setNotifications([]);
        setHasMore(false);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadNotifications();

    return () => {
      ignore = true;
    };
  }, [request, userId, filter, reloadKey]);

  const actionsDisabled =
    loading || Boolean(pendingItem) || Boolean(bulkBusy);

  const handleLoadMore = async () => {
    if (loading || loadingMore || !hasMore) return;

    setLoadingMore(true);

    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(notifications.length),
      });

      if (filter === "unread") {
        params.set("unreadOnly", "true");
      }

      const data = await request(
        `/api/v1/notifications?${params.toString()}`,
      );
      const nextItems = data?.items ?? [];

      setNotifications((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        return [
          ...prev,
          ...nextItems.filter((item) => !existingIds.has(item.id)),
        ];
      });
      setUnreadCount(Number(data?.unreadCount ?? 0));
      setHasMore(nextItems.length === PAGE_SIZE);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleMarkRead = async (notification) => {
    if (notification.isRead || actionsDisabled) return;

    setPendingItem({ id: notification.id, action: "read" });

    try {
      const updated = await request(
        `/api/v1/notifications/${notification.id}/read`,
        { method: "PATCH" },
      );

      setNotifications((prev) => {
        if (filter === "unread") {
          return prev.filter((item) => item.id !== notification.id);
        }

        return prev.map((item) =>
          item.id === notification.id ? { ...item, ...updated } : item,
        );
      });
      setUnreadCount((prev) => Math.max(0, prev - 1));
      notifyNotificationsUpdated();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setPendingItem(null);
    }
  };

  const handleDelete = async (notification) => {
    if (actionsDisabled) return;

    setPendingItem({ id: notification.id, action: "delete" });

    try {
      await request(`/api/v1/notifications/${notification.id}`, {
        method: "DELETE",
      });

      setNotifications((prev) =>
        prev.filter((item) => item.id !== notification.id),
      );

      if (!notification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      notifyNotificationsUpdated();
      toast.success("Notification deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setPendingItem(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (actionsDisabled || unreadCount === 0) return;

    setBulkBusy("read-all");

    try {
      await request("/api/v1/notifications/read-all", { method: "PATCH" });

      const readAt = new Date().toISOString();

      if (filter === "unread") {
        setNotifications([]);
        setHasMore(false);
      } else {
        setNotifications((prev) =>
          prev.map((item) =>
            item.isRead ? item : { ...item, isRead: true, readAt },
          ),
        );
      }

      setUnreadCount(0);
      notifyNotificationsUpdated();
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBulkBusy(null);
    }
  };

  const handleDeleteAll = async () => {
    if (actionsDisabled) return;

    if (
      filter === "all" &&
      notifications.length === 0 &&
      unreadCount === 0
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Delete all notifications? This action cannot be undone.",
    );

    if (!confirmed) return;

    setBulkBusy("delete-all");

    try {
      await request("/api/v1/notifications", { method: "DELETE" });

      setNotifications([]);
      setUnreadCount(0);
      setHasMore(false);
      notifyNotificationsUpdated();
      toast.success("All notifications deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBulkBusy(null);
    }
  };

  return (
    <div className="w-full min-w-0 p-8 text-left">
      <div className="w-full min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-bold text-3xl">Notifications</h2>
            <p className="text-content-muted mt-1">
              View updates about your budgets and expenses.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-line-primary bg-surface-card px-3 py-1 text-sm font-medium text-content-secondary shadow-sm">
            <BellAlertIcon className="size-4 text-content-muted" />
            {unreadCount} unread
          </span>
        </div>

        <section
          aria-label="Notification list"
          className="mt-6 w-full rounded-xl border border-line-primary bg-surface-card p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-3 border-b border-line-primary pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter notifications"
              className="inline-flex w-fit rounded-lg border border-line-input bg-surface-control p-1"
            >
              <button
                type="button"
                onClick={() => setFilter("all")}
                aria-pressed={filter === "all"}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-focus ${
                  filter === "all"
                    ? "bg-surface-card text-content-primary shadow-sm"
                    : "text-content-muted hover:text-content-primary"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilter("unread")}
                aria-pressed={filter === "unread"}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-focus ${
                  filter === "unread"
                    ? "bg-surface-card text-content-primary shadow-sm"
                    : "text-content-muted hover:text-content-primary"
                }`}
              >
                Unread
                {unreadCount > 0 && (
                  <span className="rounded-full bg-surface-accent px-1.5 text-xs font-semibold text-content-accent-strong">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={actionsDisabled || unreadCount === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-2 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                {bulkBusy === "read-all" ? (
                  <ArrowPathIcon className="size-4 animate-spin" />
                ) : (
                  <CheckIcon className="size-4" />
                )}
                Mark all read
              </button>

              <button
                type="button"
                onClick={handleDeleteAll}
                disabled={
                  actionsDisabled ||
                  (filter === "all" &&
                    notifications.length === 0 &&
                    unreadCount === 0)
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-button-destructive-border bg-button-destructive px-3 py-2 text-sm font-medium text-button-destructive-text hover:bg-button-destructive-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                {bulkBusy === "delete-all" ? (
                  <ArrowPathIcon className="size-4 animate-spin" />
                ) : (
                  <TrashIcon className="size-4" />
                )}
                Delete all
              </button>
            </div>
          </div>

          <div className="mt-5">
            {loading ? (
              <div
                className="space-y-3"
                role="status"
                aria-label="Loading notifications"
              >
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-lg border border-line-primary p-4"
                  >
                    <div className="h-4 w-40 rounded bg-surface-skeleton" />
                    <div className="mt-3 h-3 w-full rounded bg-surface-skeleton" />
                    <div className="mt-2 h-3 w-2/3 rounded bg-surface-skeleton" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="rounded-lg border border-alert-danger-border bg-alert-danger-bg px-4 py-3 text-alert-danger-text"
              >
                <p>
                  Error loading notifications: {getApiErrorMessage(loadError)}
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-3 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-1.5 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line-primary bg-surface-control px-4 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-surface-accent text-content-accent-strong">
                  <BellIcon className="size-6" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-content-primary">
                  {filter === "unread"
                    ? "No unread notifications"
                    : "No notifications yet"}
                </h3>
                <p className="mt-1 max-w-sm text-sm text-content-muted">
                  {filter === "unread"
                    ? "You're all caught up."
                    : "Updates about your budgets and expenses will appear here."}
                </p>
                {filter === "unread" && (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className="mt-4 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-1.5 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus"
                  >
                    View all notifications
                  </button>
                )}
              </div>
            ) : (
              <>
                <ul className="space-y-3">
                  {notifications.map((notification) => {
                    const isReadBusy =
                      pendingItem?.id === notification.id &&
                      pendingItem.action === "read";
                    const isDeleteBusy =
                      pendingItem?.id === notification.id &&
                      pendingItem.action === "delete";
                    const itemBusy =
                      pendingItem?.id === notification.id ||
                      Boolean(bulkBusy);

                    return (
                      <li
                        key={notification.id}
                        className={`rounded-lg border border-line-primary p-4 transition-colors ${
                          notification.isRead
                            ? "bg-surface-card"
                            : "bg-surface-control"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {!notification.isRead && (
                                <span
                                  className="size-2 shrink-0 rounded-full bg-content-accent"
                                  aria-label="Unread"
                                />
                              )}
                              <h3 className="text-sm font-semibold text-content-primary">
                                {notification.title}
                              </h3>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                                  TYPE_BADGE_CLASS[notification.type] ??
                                  DEFAULT_TYPE_BADGE_CLASS
                                }`}
                              >
                                {formatTypeLabel(notification.type)}
                              </span>
                            </div>

                            <p className="mt-2 whitespace-pre-line break-words text-sm text-content-secondary">
                              {notification.message}
                            </p>

                            <p className="mt-2 text-xs text-content-muted">
                              {formatNotificationTime(
                                notification.createdAt,
                              )}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {!notification.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkRead(notification)}
                                disabled={actionsDisabled || itemBusy}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-button-secondary-border bg-button-secondary px-3 py-1.5 text-xs font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isReadBusy ? (
                                  <ArrowPathIcon className="size-4 animate-spin" />
                                ) : (
                                  <CheckIcon className="size-4" />
                                )}
                                Mark read
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDelete(notification)}
                              disabled={actionsDisabled || itemBusy}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-alert-danger-border bg-surface-card px-3 py-1.5 text-xs font-medium text-content-danger hover:bg-alert-danger-bg focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isDeleteBusy ? (
                                <ArrowPathIcon className="size-4 animate-spin" />
                              ) : (
                                <TrashIcon className="size-4" />
                              )}
                              Delete
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {hasMore && (
                  <div className="mt-5 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={loadingMore || actionsDisabled}
                      className="inline-flex items-center gap-2 rounded-lg border border-button-secondary-border bg-button-secondary px-4 py-2 text-sm font-medium text-button-secondary-text hover:bg-button-secondary-hover focus:outline-none focus:ring-2 focus:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loadingMore && (
                        <ArrowPathIcon className="size-4 animate-spin" />
                      )}
                      {loadingMore ? "Loading..." : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default NotificationsPage;
