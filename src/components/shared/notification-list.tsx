"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoadState } from "@/components/shared/load-state";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import {
  describeWhen,
  INBOX_CHANGED_EVENT,
  NOTIFICATION_FILTERS,
  NOTIFICATION_TYPES,
  type NotificationFilter,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { Inbox, Notification } from "@/types/models";

const REFRESH_MS = 30_000;

/** The inbox. Opening a notification marks it read and goes to the page it is about. */
export function NotificationList() {
  const router = useRouter();
  const [filter, setFilter] = useState<NotificationFilter>("ALL");
  const { data, error, reload } = useApi<Inbox>(`/notifications${NOTIFICATION_FILTERS[filter].query}`, REFRESH_MS);
  const { run, isBusy } = useAction();
  const unread = data?.unread ?? 0;

  function handleChanged() {
    reload();
    window.dispatchEvent(new Event(INBOX_CHANGED_EVENT));
  }

  function handleOpen({ id, link, read }: Notification) {
    // Going to the page matters more than the count, so a failure here stays quiet.
    if (!read) api(`/notifications/${id}/read`, "POST").then(handleChanged, () => {});
    router.push(link);
  }

  async function handleReadAll() {
    await run(() => api("/notifications/read-all", "POST"), "Everything is marked as read");
    handleChanged();
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">{unread > 0 ? `${unread} unread` : "You are up to date"}</p>
        </div>
        {unread > 0 && (
          <Button variant="outline" disabled={isBusy} onClick={handleReadAll}>
            Mark all as read
          </Button>
        )}
      </div>

      <div role="group" aria-label="Filter" className="flex w-fit gap-1 rounded-full bg-muted p-1">
        {Object.entries(NOTIFICATION_FILTERS).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key as NotificationFilter)}
            className={cn(
              "h-9 rounded-full px-4 text-sm font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring",
              filter === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-border bg-card p-8 text-center text-muted-foreground">
          {filter === "ALL" ? "Nothing yet. News about your parcels shows up here." : "Nothing here."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
          {data.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleOpen(item)}
                className={cn(
                  "flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  !item.read && "bg-accent/50"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("mt-2 size-2.5 shrink-0 rounded-full", !item.read && "bg-primary")}
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={cn(!item.read && "font-semibold")}>
                    {item.title}
                    {!item.read && <span className="sr-only"> (unread)</span>}
                  </span>
                  {item.body && <span className="text-sm text-muted-foreground">{item.body}</span>}
                  <span className="text-xs text-muted-foreground">
                    {NOTIFICATION_TYPES[item.type]}, {describeWhen(item.createdAt)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
