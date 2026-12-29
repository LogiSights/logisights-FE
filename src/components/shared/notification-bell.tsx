"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { animate } from "animejs";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { INBOX_CHANGED_EVENT, newArrivals } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { Inbox } from "@/types/models";

const REFRESH_MS = 20_000;
/** More than this at once would fill the screen, so the rest wait in the inbox. */
const MAX_MESSAGES = 3;

/** Opens the inbox, and shows a message when something new arrives while the app is open. */
export function NotificationBell({ className }: { className?: string }) {
  const router = useRouter();
  const { data: inbox, reload } = useApi<Inbox>("/notifications?size=20", REFRESH_MS);
  const lastSeen = useRef<Inbox | null>(null);
  const bell = useRef<SVGSVGElement>(null);
  const unread = inbox?.unread ?? 0;

  useEffect(() => {
    window.addEventListener(INBOX_CHANGED_EVENT, reload);
    return () => window.removeEventListener(INBOX_CHANGED_EVENT, reload);
  }, [reload]);

  useEffect(() => {
    if (!inbox) return;
    const arrivals = newArrivals(lastSeen.current, inbox);
    if (arrivals.length > 0 && bell.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animate(bell.current, { rotate: [0, 18, -15, 10, -6, 0], duration: 900, ease: "inOut(2)" });
    }
    for (const { id, title, body, link } of arrivals.slice(-MAX_MESSAGES)) {
      toast.info(title, {
        id,
        description: body,
        action: {
          label: "Open",
          onClick: () => {
            // The count catches up on the next refresh if this fails.
            api(`/notifications/${id}/read`, "POST").then(reload, () => {});
            router.push(link);
          },
        },
      });
    }
    lastSeen.current = inbox;
  }, [inbox, reload, router]);

  return (
    <Link
      href="/notifications"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative", className)}
    >
      <Bell ref={bell} size={18} className="origin-top" aria-hidden="true" />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 min-w-4.5 rounded-full bg-primary px-1 text-center text-[11px] leading-4.5 font-bold text-primary-foreground"
        >
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
