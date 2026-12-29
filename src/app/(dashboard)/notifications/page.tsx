import type { Metadata } from "next";
import { NotificationList } from "@/components/shared/notification-list";

export const metadata: Metadata = { title: "Notifications | LogiSight" };

export default function NotificationsPage() {
  return <NotificationList />;
}
