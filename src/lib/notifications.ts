import { format, isToday, isYesterday } from "date-fns";
import type { Inbox, Notification } from "@/types/models";

export const NOTIFICATION_FILTERS = {
  ALL: { label: "All", query: "" },
  UNREAD: { label: "Unread", query: "?unread=true" },
  ACTION: { label: "Needs action", query: "?type=ACTION" },
} as const;

export type NotificationFilter = keyof typeof NOTIFICATION_FILTERS;

export const NOTIFICATION_TYPES: Record<Notification["type"], string> = {
  ACTION: "Needs action",
  UPDATE: "Update",
  PAYMENT: "Payment",
};

/** Something was read, so every unread count on the page is out of date. */
export const INBOX_CHANGED_EVENT = "logisight-inbox-changed";

export function describeWhen(createdAt: string): string {
  const at = new Date(createdAt);
  if (isToday(at)) return `Today at ${format(at, "HH:mm")}`;
  if (isYesterday(at)) return `Yesterday at ${format(at, "HH:mm")}`;
  return format(at, "d MMM");
}

/** What arrived since the last look, oldest first. Nothing on the first look, when all of it is old news. */
export function newArrivals(previous: Inbox | null, next: Inbox): Notification[] {
  if (!previous) return [];
  const known = new Set(previous.items.map(({ id }) => id));
  const newest = previous.items[0]?.createdAt ?? "";
  return next.items
    .filter(({ id, read, createdAt }) => !read && !known.has(id) && createdAt >= newest)
    .toReversed();
}
