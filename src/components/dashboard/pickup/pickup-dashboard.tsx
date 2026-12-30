"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ArrowDownToLine, ArrowUpFromLine, ScanLine } from "lucide-react";
import { HeroCard, HeroTitle, MapHero } from "@/components/look/map-hero";
import { HandoverScreens } from "@/components/look/handover-screens";
import { ScanDialog } from "@/components/look/scan-dialog";
import { CashToHandIn } from "@/components/shared/cash-to-hand-in";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { LoadState } from "@/components/shared/load-state";
import { Stats } from "@/components/shared/stats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { ksh } from "@/lib/money";
import { WHOLE_NETWORK } from "@/lib/sender/tracking";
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
  const [handingOver, setHandingOver] = useState<PickupInventoryItem | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  function reloadAll() {
    inventory.reload();
    summary.reload();
    activity.reload();
  }

  async function checkIn(trackingId: string) {
    const saved = await run(
      () => api("/pickup/activity", "POST", { trackingId, action: "CHECK_IN" }),
      `${trackingId} checked in`
    );
    reloadAll();
    return saved;
  }

  async function handOver(trackingId: string, pin: string, cashReceived: boolean) {
    try {
      await api("/pickup/activity", "POST", { trackingId, action: "CHECK_OUT", pin, cashReceived });
    } finally {
      reloadAll();
    }
  }

  /** A parcel already here is being collected. Any other one has just arrived. */
  async function handleFound(trackingId: string) {
    setIsScanning(false);
    const item = inventory.data?.find((parcel) => parcel.trackingId === trackingId);
    if (item) setHandingOver(item);
    else await checkIn(trackingId);
  }

  async function handleCheckIn(event: React.FormEvent) {
    event.preventDefault();
    if (await checkIn(checkInId.trim().toUpperCase())) setCheckInId("");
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
      key: "toCollect",
      header: "To collect",
      accessor: (row) => (row.toCollectKes > 0 ? ksh(row.toCollectKes) : "-"),
    },
    {
      key: "action",
      header: "",
      accessor: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setHandingOver(row)}
        >
          Hand over
        </Button>
      ),
    },
  ];

  if (!points.data) return <LoadState error={points.error} onRetry={points.reload} />;

  const [point] = points.data;
  const awaiting = summary.data?.awaitingPickup ?? 0;

  return (
    <div className="flex flex-col gap-6">
      {!point ? (
        <MapHero route={WHOLE_NETWORK}>
          <HeroCard>
            <HeroTitle>You have no pickup point yet</HeroTitle>
            <p className="text-[15px] leading-snug">Ask an admin to add you to one.</p>
          </HeroCard>
        </MapHero>
      ) : (
        !inventory.data || !summary.data ? (
          <LoadState
            error={inventory.error ?? summary.error}
            onRetry={() => {
              inventory.reload();
              summary.reload();
            }}
          />
        ) : (
          <>
            <MapHero route={{ from: point.city, to: point.city, isLineActive: false }}>
              <HeroCard>
                <p className="font-bold text-muted-foreground">
                  {points.data.map(({ name }) => name).join(", ")}
                </p>
                <HeroTitle>
                  {awaiting === 0
                    ? "No parcels are waiting here"
                    : `${awaiting} ${awaiting === 1 ? "parcel is" : "parcels are"} waiting to be picked up`}
                </HeroTitle>
                <Button size="xl" disabled={isBusy} onClick={() => setIsScanning(true)}>
                  <ScanLine aria-hidden="true" />
                  Scan a parcel
                </Button>
                <form onSubmit={handleCheckIn} className="flex flex-col gap-2 border-t-2 border-muted pt-4">
                  <Label htmlFor="checkInId">Or check one in by its tracking ID</Label>
                  <div className="flex gap-2">
                    <Input
                      id="checkInId"
                      placeholder="LGS-7KQ2MX"
                      autoComplete="off"
                      value={checkInId}
                      onChange={(event) => setCheckInId(event.target.value)}
                    />
                    <Button type="submit" variant="secondary" disabled={isBusy || !checkInId.trim()}>
                      Check in
                    </Button>
                  </div>
                </form>
              </HeroCard>
            </MapHero>

            <Stats
              items={[
                { label: "Waiting for pickup", value: summary.data.awaitingPickup },
                { label: "Checked in today", value: summary.data.checkedInToday },
                { label: "Handed over today", value: summary.data.checkedOutToday },
                { label: `Over ${OVERDUE_AFTER_DAYS} days`, value: inventory.data.filter(isOverdue).length },
              ]}
            />

            <CashToHandIn amountKes={summary.data.cashHeldKes} />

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
              <div className="flex flex-col gap-3 self-start rounded-[var(--radius-card)] bg-card p-4">
                <h2 className="font-heading text-base font-bold">Recent activity</h2>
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
                        <span className="text-sm text-muted-foreground">
                          {event.staffName}, {format(new Date(event.createdAt), "d MMM, HH:mm")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )
      )}

      <ScanDialog open={isScanning} onOpenChange={setIsScanning} onFound={handleFound} />

      {handingOver && (
        <HandoverScreens
          toCollectKes={handingOver.toCollectKes}
          onPaid={reloadAll}
          trackingId={handingOver.trackingId}
          recipientName={handingOver.recipientName}
          recipientPhone={handingOver.recipientPhone}
          action="Hand over"
          doneTitle="Handed over"
          onSubmit={(pin, cashReceived) => handOver(handingOver.trackingId, pin, cashReceived)}
          onClose={() => setHandingOver(null)}
        />
      )}
    </div>
  );
}
