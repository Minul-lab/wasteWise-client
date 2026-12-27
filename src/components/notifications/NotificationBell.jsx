"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bell,
  BellOff,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckCheck,
  ClipboardList,
  CreditCard,
  Loader2,
  Recycle,
  RefreshCw,
  Truck,
  UserCheck,
  UserCog,
  XCircle,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";
import { getRequestDetailsPathForRole } from "@/lib/auth-redirect";
import { NOTIFICATIONS_REFRESH_EVENT } from "@/lib/notification-events";
import { useToast } from "@/components/ui/toast";

const POLL_INTERVAL_MS = 30000;
const MAX_ARRIVAL_TOASTS = 3;

const NOTIFICATION_META = {
  REQUEST_CREATED: {
    icon: ClipboardList,
    className: "border-[#cfe0d2] bg-[#f4f9f3] text-[#064B32]",
  },
  REQUEST_APPROVED: {
    icon: CheckCircle2,
    className: "border-[#b7deb1] bg-[#e3f5e0] text-[#064B32]",
  },
  REQUEST_REJECTED: {
    icon: XCircle,
    className: "border-red-200 bg-red-50 text-red-700",
  },
  REQUEST_CANCELLED: {
    icon: XCircle,
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
  OPERATOR_ASSIGNED: {
    icon: UserCheck,
    className: "border-sky-200 bg-sky-50 text-sky-800",
  },
  PICKUP_SCHEDULED: {
    icon: CalendarDays,
    className: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
  COLLECTION_RECORDED: {
    icon: Truck,
    className: "border-teal-200 bg-teal-50 text-teal-800",
  },
  PAYMENT_SUCCESSFUL: {
    icon: CreditCard,
    className: "border-[#b7deb1] bg-[#e3f5e0] text-[#064B32]",
  },
  PAYMENT_FAILED: {
    icon: AlertCircle,
    className: "border-red-200 bg-red-50 text-red-700",
  },
  PICKUP_COMPLETED: {
    icon: Recycle,
    className: "border-[#b7deb1] bg-[#e3f5e0] text-[#064B32]",
  },
  OPERATOR_ACCOUNT_UPDATED: {
    icon: UserCog,
    className: "border-[#cfe0d2] bg-[#f4f9f3] text-[#064B32]",
  },
};

const FALLBACK_META = {
  icon: Bell,
  className: "border-[#cfe0d2] bg-[#f4f9f3] text-[#064B32]",
};

function getArrivalToastVariant(type) {
  if (type === "PAYMENT_FAILED" || type === "REQUEST_REJECTED") return "error";
  if (
    type === "REQUEST_APPROVED" ||
    type === "PAYMENT_SUCCESSFUL" ||
    type === "PICKUP_COMPLETED"
  ) {
    return "success";
  }
  return "info";
}

function formatNotificationTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  }).format(date);
}

export default function NotificationBell({ user }) {
  const pathname = usePathname();
  const { toast } = useToast();

  const panelRef = useRef(null);
  const requestSequenceRef = useRef(0);
  const initializedRef = useRef(false);
  const seenIdsRef = useRef(new Set());
  const markingIdsRef = useRef(new Set());

  const userId = user?.id || user?._id || "";
  const userRole = user?.role;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [markingIds, setMarkingIds] = useState(() => new Set());

  const closePanel = useCallback(() => {
    if (panelRef.current) panelRef.current.open = false;
  }, []);

  const refreshNotifications = useCallback(
    async ({ silent = false } = {}) => {
      if (!userId) return;

      requestSequenceRef.current += 1;
      const requestId = requestSequenceRef.current;
      if (!silent) setRefreshing(true);

      try {
        const response = await fetchWithAuth("/api/notifications/my");
        if (requestId !== requestSequenceRef.current) return;

        const list = Array.isArray(response?.data) ? response.data : [];
        const nextUnreadCount =
          typeof response?.unreadCount === "number"
            ? response.unreadCount
            : list.filter((item) => !item?.isRead).length;

        const seenIds = seenIdsRef.current;

        if (!initializedRef.current) {
          // Baseline the first load so already-existing notifications do not
          // replay as arrival toasts on every page load.
          list.forEach((item) => {
            if (item?._id) seenIds.add(String(item._id));
          });
          initializedRef.current = true;
        } else {
          const newUnread = list.filter(
            (item) =>
              item?._id && !item.isRead && !seenIds.has(String(item._id)),
          );

          list.forEach((item) => {
            if (item?._id) seenIds.add(String(item._id));
          });

          newUnread.slice(0, MAX_ARRIVAL_TOASTS).forEach((item) => {
            const variant = getArrivalToastVariant(item.type);
            toast[variant]({
              title: item.title || "New notification",
              message:
                item.message || "You have a new WasteWise notification.",
            });
          });
        }

        setNotifications(list);
        setUnreadCount(nextUnreadCount);
        setError("");
      } catch (err) {
        if (requestId !== requestSequenceRef.current) return;

        if (err?.status === 401) {
          if (!silent) {
            setError("Your session has expired. Please sign in again.");
          }
          return;
        }

        if (!silent) {
          setError(err?.message || "Could not load notifications.");
        }
      } finally {
        if (requestId === requestSequenceRef.current) setRefreshing(false);
      }
    },
    [toast, userId],
  );

  const markOneAsRead = useCallback(
    async (notification, { quiet = false } = {}) => {
      const id = notification?._id ? String(notification._id) : "";
      if (!id || notification.isRead || markingIdsRef.current.has(id)) return;

      markingIdsRef.current.add(id);
      setMarkingIds(new Set(markingIdsRef.current));

      try {
        const response = await fetchWithAuth(
          `/api/notifications/${encodeURIComponent(id)}/read`,
          { method: "PATCH" },
        );
        const updated =
          response?.data && typeof response.data === "object"
            ? response.data
            : {};

        setNotifications((prev) =>
          prev.map((item) =>
            String(item._id) === id
              ? { ...item, ...updated, _id: item._id, isRead: true }
              : item,
          ),
        );
        setUnreadCount((prev) =>
          typeof response?.unreadCount === "number"
            ? response.unreadCount
            : Math.max(0, prev - 1),
        );
        setError("");
      } catch (err) {
        if (!quiet) {
          toast.error(
            err?.message || "Could not mark the notification as read.",
          );
        }
      } finally {
        markingIdsRef.current.delete(id);
        setMarkingIds(new Set(markingIdsRef.current));
      }
    },
    [toast],
  );

  const markAllAsRead = useCallback(async () => {
    if (markingAll || unreadCount === 0) return;

    setMarkingAll(true);
    try {
      await fetchWithAuth("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true })),
      );
      setUnreadCount(0);
      setError("");
      toast.success("All notifications marked as read.");
    } catch (err) {
      if (err?.status === 401) {
        setError("Your session has expired. Please sign in again.");
      } else {
        const message =
          err?.message || "Could not mark notifications as read.";
        setError(message);
        toast.error(message);
      }
    } finally {
      setMarkingAll(false);
    }
  }, [markingAll, toast, unreadCount]);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      await refreshNotifications({ silent: false });
      if (active) setLoading(false);
    }

    loadInitial();

    const intervalId = window.setInterval(() => {
      refreshNotifications({ silent: true });
    }, POLL_INTERVAL_MS);

    function handleWindowFocus() {
      refreshNotifications({ silent: true });
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        refreshNotifications({ silent: true });
      }
    }

    function handleRefreshRequest() {
      refreshNotifications({ silent: true });
    }

    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, handleRefreshRequest);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      requestSequenceRef.current += 1;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener(
        NOTIFICATIONS_REFRESH_EVENT,
        handleRefreshRequest,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshNotifications]);

  useEffect(() => {
    function handlePointerDown(event) {
      const panel = panelRef.current;
      if (panel?.open && !panel.contains(event.target)) {
        panel.open = false;
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") closePanel();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closePanel]);

  useEffect(() => {
    closePanel();
  }, [pathname, closePanel]);

  const handleToggle = (event) => {
    if (event.currentTarget.open) {
      refreshNotifications({ silent: false });
    }
  };

  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <details ref={panelRef} onToggle={handleToggle} className="group relative">
      <summary
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        className="relative flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#c9dacd] bg-white text-[#064B32] transition hover:bg-[#f0f6f0] [&::-webkit-details-marker]:hidden"
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#39D900] px-1 text-[10px] leading-none font-bold text-[#14251C] ring-2 ring-white"
          >
            {badgeText}
          </span>
        )}
      </summary>

      <div className="fixed inset-x-4 top-[77px] z-50 overflow-hidden rounded-2xl border border-[#dce8df] bg-white shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ede6] bg-[#f4f9f3] px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#14251C]">Notifications</h2>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#dff3db] px-2 py-0.5 text-[11px] font-semibold text-[#064B32]">
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => refreshNotifications({ silent: false })}
              disabled={refreshing}
              aria-label="Refresh notifications"
              title="Refresh notifications"
              className="rounded-lg p-1.5 text-[#42584a] transition hover:bg-[#e6f2e8] hover:text-[#064B32] disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={refreshing ? "animate-spin" : undefined}
              />
            </button>
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#064B32] transition hover:bg-[#e6f2e8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {markingAll ? (
                <Loader2
                  size={14}
                  aria-hidden="true"
                  className="animate-spin"
                />
              ) : (
                <CheckCheck size={14} aria-hidden="true" />
              )}
              Mark all read
            </button>
          </div>
        </div>

        <div className="max-h-[min(26rem,calc(100dvh-10rem))] overflow-y-auto">
          {loading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-[#53665a]"
            >
              <Loader2
                size={16}
                aria-hidden="true"
                className="animate-spin text-[#064B32]"
              />
              Loading notifications...
            </div>
          ) : error && notifications.length === 0 ? (
            <div role="alert" className="px-5 py-8 text-center">
              <AlertCircle
                size={22}
                aria-hidden="true"
                className="mx-auto text-red-600"
              />
              <p className="mt-2 text-sm font-semibold text-[#14251C]">
                Could not load notifications
              </p>
              <p className="mt-1 text-xs text-[#53665a]">{error}</p>
              <button
                type="button"
                onClick={() => refreshNotifications({ silent: false })}
                disabled={refreshing}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#064B32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b6241] disabled:opacity-60"
              >
                {refreshing ? (
                  <Loader2 size={13} aria-hidden="true" className="animate-spin" />
                ) : (
                  <RefreshCw size={13} aria-hidden="true" />
                )}
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf5ec] text-[#064B32]">
                <BellOff size={20} aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#14251C]">
                You&apos;re all caught up
              </p>
              <p className="mt-1 text-xs text-[#53665a]">
                Pickup updates and payment alerts will appear here.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#edf3ee]">
                {notifications.map((notification) => {
                  const meta =
                    NOTIFICATION_META[notification.type] || FALLBACK_META;
                  const Icon = meta.icon;
                  const isUnread = !notification.isRead;
                  const href = getRequestDetailsPathForRole(
                    userRole,
                    notification.pickupRequest,
                  );
                  const isMarking = markingIds.has(String(notification._id));

                  return (
                    <li
                      key={String(notification._id)}
                      className={`flex gap-3 px-4 py-3.5 ${
                        isUnread ? "bg-[#f8fcf7]" : "bg-white"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${meta.className}`}
                      >
                        <Icon size={15} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {href ? (
                              <Link
                                href={href}
                                onClick={() => {
                                  closePanel();
                                  if (isUnread) {
                                    markOneAsRead(notification, {
                                      quiet: true,
                                    });
                                  }
                                }}
                                className="text-sm font-semibold break-words text-[#14251C] underline-offset-2 transition hover:text-[#064B32] hover:underline"
                              >
                                {notification.title}
                              </Link>
                            ) : (
                              <p className="text-sm font-semibold break-words text-[#14251C]">
                                {notification.title}
                              </p>
                            )}
                          </div>

                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => markOneAsRead(notification)}
                              disabled={isMarking}
                              aria-label={`Mark "${notification.title}" as read`}
                              title="Mark as read"
                              className="shrink-0 rounded-lg p-1.5 text-[#42584a] transition hover:bg-[#e6f2e8] hover:text-[#064B32] disabled:opacity-50"
                            >
                              {isMarking ? (
                                <Loader2
                                  size={14}
                                  aria-hidden="true"
                                  className="animate-spin"
                                />
                              ) : (
                                <Check size={15} aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>

                        <p className="mt-0.5 text-xs leading-relaxed break-words text-[#42584a]">
                          {notification.message}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <time
                            dateTime={notification.createdAt || undefined}
                            suppressHydrationWarning
                            className="text-[11px] font-medium text-[#42584a]"
                          >
                            {formatNotificationTime(notification.createdAt)}
                          </time>
                          {isUnread && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#064B32]">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#39D900]"
                              />
                              Unread
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {error && (
                <p
                  role="alert"
                  className="border-t border-[#edf3ee] bg-red-50 px-4 py-2 text-xs text-red-700"
                >
                  {error}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </details>
  );
}
