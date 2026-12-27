export const NOTIFICATIONS_REFRESH_EVENT = "wastewise:notifications-refresh";

export function requestNotificationsRefresh() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NOTIFICATIONS_REFRESH_EVENT));
}
