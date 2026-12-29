"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ArrowDownToLine, ArrowUpFromLine, PackageCheck } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { LoadState } from "@/components/shared/load-state";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { cn } from "@/lib/utils";
import type { PickupActivity, PickupInventoryItem, PickupPoint, PickupSummary } from "@/types/models";

const REFRESH_MS = 30_000;
const OVERDUE_AFTER_DAYS = 3;

const isOverdue = (item: PickupInventoryItem) => item.daysWaiting > OVERDUE_AFTER_DAYS;

export function PickupDashboard() {
  const points = useApi<PickupPoint[]>("/pickup/points");
  const inventory = useApi<PickupInventoryItem[]>("/pickup/inventory", REFRESH_MS);
  const summary = useApi<PickupSummary>("/pickup/summary", REFRESH_MS);
  const activity = useApi<PickupActivity[]>("/pickup/activity", REFRESH_MS);
  const { run, isBusy } = useAction();
  const [checkInId, setCheckInId] = useState("");

  async function record(trackingId: string, action: PickupActivity["action"]) {
    const saved = await run(
      () => api("/pickup/activity", "POST", { trackingId, action }),
      `${trackingId} ${action === "CHECK_IN" ? "checked in" : "handed over"}`
    );
    inventory.reload();
    summary.reload();
    activity.reload();
    return saved;
  }

  async function handleCheckIn(event: React.FormEvent) {
    event.preventDefault();
    if (await record(checkInId.trim().toUpperCase(), "CHECK_IN")) setCheckInId("");
  }

  const columns: DataTableColumn<PickupInventoryItem>[] = [
    { key: "trackingId", header: "Tracking ID", accessor: (row) => row.trackingId },
    { key: "recipientName", header: "Recipient", accessor: (row) => row.recipientName },
    { key: "recipientPhone", header: "Phone", accessor: (row) => row.recipientPhone },
    {
      key: "dateArrived",
      header: "Arrived",
      sortable: true,
      sortValue: (row) => row.dateArrived,
      accessor: (row) => format(new Date(row.dateArrived), "d MMM, HH:mm"),
    },
    {
      key: "daysWaiting",
      header: "Waiting",
      sortable: true,
      sortValue: (row) => row.daysWaiting,
      accessor: (row) => (
        <span className={cn(isOverdue(row) && "font-medium text-destructive")}>
          {row.daysWaiting} {row.daysWaiting === 1 ? "day" : "days"}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      accessor: (row) => (
        <Button
          size="sm"
          variant="outline"
          disabled={isBusy}
          onClick={() => record(row.trackingId, "CHECK_OUT")}
        >
          Hand over
        </Button>
      ),
    },
  ];

  if (!points.data) return <LoadState error={points.error} onRetry={points.reload} />;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Pickup dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {points.data.length > 0
            ? points.data.map((point) => point.name).join(", ")
            : "You are not linked to a pickup point yet. Ask an admin to add you to one."}
        </p>
      </div>

      {points.data.length > 0 &&
        (!inventory.data || !summary.data ? (
          <LoadState
            error={inventory.error ?? summary.error}
            onRetry={() => {
              inventory.reload();
              summary.reload();
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                stat={{ label: "Awaiting pickup", value: summary.data.awaitingPickup, icon: "ClipboardList" }}
              />
              <StatCard
                stat={{ label: "Checked in today", value: summary.data.checkedInToday, icon: "Truck" }}
              />
              <StatCard
                stat={{ label: "Handed over today", value: summary.data.checkedOutToday, icon: "CheckCircle2" }}
              />
              <StatCard
                stat={{
                  label: `Over ${OVERDUE_AFTER_DAYS} days`,
                  value: inventory.data.filter(isOverdue).length,
                  icon: "Clock",
                }}
              />
            </div>

            <form
              onSubmit={handleCheckIn}
              className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-card p-4 sm:flex-row sm:items-end sm:gap-3"
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="checkInId">Check in a parcel</Label>
                <Input
                  id="checkInId"
                  placeholder="Tracking ID, for example LGS-7KQ2MX"
                  autoComplete="off"
                  value={checkInId}
                  onChange={(event) => setCheckInId(event.target.value)}
                />
              </div>
              <Button type="submit" className="h-9 gap-1.5" disabled={isBusy || !checkInId.trim()}>
                <PackageCheck size={16} aria-hidden="true" />
                Check in
              </Button>
            </form>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <DataTable
                  columns={columns}
                  data={inventory.data}
                  getRowId={(row) => row.id}
                  searchable
                  searchPlaceholder="Search by tracking ID or recipient"
                  searchAccessor={(row) => `${row.trackingId} ${row.recipientName}`}
                  emptyMessage={
                    inventory.data.length === 0
                      ? "No parcels are waiting for pickup."
                      : "No parcels match your search."
                  }
                />
              </div>
              <div className="flex flex-col gap-3 self-start rounded-[var(--radius-card)] border border-border bg-card p-4">
                <h2 className="font-heading text-sm font-semibold">Recent activity</h2>
                {activity.data?.length === 0 && (
                  <p className="text-sm text-muted-foreground">Nothing yet.</p>
                )}
                <ul className="flex flex-col gap-3">
                  {activity.data?.map((event) => (
                    <li key={event.id} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={cn(
                          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                          event.action === "CHECK_IN" ? "bg-success/15 text-success" : "bg-info/15 text-info"
                        )}
                      >
                        {event.action === "CHECK_IN" ? (
                          <ArrowDownToLine size={13} aria-hidden="true" />
                        ) : (
                          <ArrowUpFromLine size={13} aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex flex-col">
                        <span>
                          {event.action === "CHECK_IN" ? "Checked in" : "Handed over"}{" "}
                          <span className="font-medium">{event.trackingId}</span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {event.staffName}, {format(new Date(event.createdAt), "d MMM, HH:mm")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ))}
    </div>
  );
}
