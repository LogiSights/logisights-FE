"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import { HeroCard, HeroTitle, MapHero } from "@/components/look/map-hero";
import { Notice } from "@/components/shared/notice";
import { Stats } from "@/components/shared/stats";
import { OptionsSelect } from "@/components/shared/options-select";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { useApi } from "@/lib/api/use-api";
import { describeEstimate } from "@/lib/estimate";
import { ksh } from "@/lib/money";
import { destinationOf, STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { isMoving, parcelHeadline, parcelRoute, trackingProgress, WHOLE_NETWORK } from "@/lib/sender/tracking";
import type { Owed, Parcel, ParcelStatus } from "@/types/models";
import { ParcelDetails } from "./parcel-details";
import { StatusTimeline } from "./status-timeline";

const REFRESH_MS = 60_000;
const STATUS_FILTERS = { ALL: "All statuses", ...STATUS_LABELS };

const isUnpaid = ({ ready, status }: Parcel) => !ready && status === "PENDING";

/** The parcel to look at first: one on the move, then one that waits for payment or a driver. */
function toFocus(parcels: Parcel[]): Parcel | undefined {
  return parcels.find(isMoving) ?? parcels.find(isUnpaid) ?? parcels.find(({ status }) => status === "PENDING");
}

function FocusCard({ parcel, onOpen }: { parcel: Parcel; onOpen: () => void }) {
  const estimate = describeEstimate(parcel);
  const needsPayment = isUnpaid(parcel);
  return (
    <HeroCard>
      <div className="flex justify-between gap-3 text-sm text-muted-foreground">
        <span className="font-bold">{parcel.trackingId}</span>
        <span>For {parcel.recipientName}</span>
      </div>
      <HeroTitle>{needsPayment ? "Pay to send this parcel" : parcelHeadline(parcel)}</HeroTitle>
      <p className="text-[15px] leading-snug text-pretty">
        {destinationOf(parcel)}.{estimate && !needsPayment && ` Estimated arrival ${estimate}.`}
      </p>
      <StatusTimeline {...trackingProgress(parcel)} />
      <div className="flex flex-wrap gap-2">
        <Button size="lg" className="flex-1" onClick={onOpen}>
          {needsPayment ? `Pay Ksh ${parcel.costKes.toLocaleString()}` : "See details and PIN"}
        </Button>
        <Link href="/sender/book" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
          Book another
        </Link>
      </div>
    </HeroCard>
  );
}

function toStats(parcels: Parcel[]) {
  const count = (matches: (parcel: Parcel) => boolean) => parcels.filter(matches).length;
  return [
    { label: "All parcels", value: parcels.length },
    { label: "On the way", value: count(isMoving) },
    { label: "Delivered", value: count((parcel) => parcel.status === "DELIVERED") },
    {
      label: "To pay",
      value: count(isUnpaid),
    },
  ];
}

export function SenderDashboard() {
  const { data: parcels, error, reload } = useApi<Parcel[]>("/parcels", REFRESH_MS);
  const { data: owed } = useApi<Owed>("/cash/owed", REFRESH_MS);
  const [statusFilter, setStatusFilter] = useState<ParcelStatus | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredParcels = useMemo(
    () => (parcels ?? []).filter((parcel) => statusFilter === "ALL" || parcel.status === statusFilter),
    [parcels, statusFilter]
  );
  const focus = toFocus(parcels ?? []);

  const columns: DataTableColumn<Parcel>[] = [
    { key: "trackingId", header: "Tracking ID", accessor: (row) => row.trackingId },
    {
      key: "destination",
      header: "Destination",
      accessor: (row) => destinationOf(row),
    },
    {
      key: "createdAt",
      header: "Booked",
      sortable: true,
      sortValue: (row) => row.createdAt,
      accessor: (row) => format(new Date(row.createdAt), "d MMM yyyy"),
    },
    {
      key: "cost",
      header: "Cost (Ksh)",
      sortable: true,
      sortValue: (row) => row.costKes,
      accessor: (row) => row.costKes.toLocaleString(),
    },
    { key: "status", header: "Status", accessor: (row) => <StatusBadge status={row.status} /> },
    {
      key: "action",
      header: "",
      accessor: (row) => {
        const needsPayment = isUnpaid(row);
        return (
          <Button
            size="sm"
            variant={needsPayment ? "default" : "outline"}
            onClick={() => setSelectedId(row.trackingId)}
          >
            {needsPayment ? "Pay" : "Details"}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {!parcels ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <MapHero route={focus ? parcelRoute(focus) : WHOLE_NETWORK}>
            {focus ? (
              <FocusCard parcel={focus} onOpen={() => setSelectedId(focus.trackingId)} />
            ) : (
              <HeroCard>
                <HeroTitle>Where is your next parcel going?</HeroTitle>
                <p className="text-[15px] leading-snug">Send it to any of nine towns, from Eldoret to Malindi.</p>
                <Link href="/sender/book" className={buttonVariants({ size: "lg" })}>
                  Book a parcel
                </Link>
              </HeroCard>
            )}
          </MapHero>

          <Stats items={toStats(parcels)} />

          {owed && owed.readyKes + owed.waitingKes > 0 && (
            <Notice>
              We owe you {ksh(owed.readyKes + owed.waitingKes)} for goods we delivered.
              {owed.waitingKes > 0 && ` ${ksh(owed.waitingKes)} of it is still with our driver or agent.`}
            </Notice>
          )}

          <div>
            <h2 className="mb-3 text-xl font-extrabold tracking-tight">All your parcels</h2>
            <DataTable
              columns={columns}
              data={filteredParcels}
              getRowId={(row) => row.id}
              searchable
              searchPlaceholder="Search by tracking ID, recipient or destination"
              searchAccessor={(row) =>
                `${row.trackingId} ${row.recipientName} ${destinationOf(row)}`
              }
              emptyMessage={
                parcels.length === 0
                  ? "You have not booked a parcel yet."
                  : "No parcels match your filters."
              }
              filters={
                <OptionsSelect
                  label="Filter by status"
                  className="w-full sm:w-44"
                  options={STATUS_FILTERS}
                  value={statusFilter}
                  onChange={setStatusFilter}
                />
              }
            />
          </div>
        </>
      )}

      <DetailSheet
        open={selectedId !== null}
        onOpenChange={(open) => !open && setSelectedId(null)}
        title={selectedId}
        description="Parcel details"
      >
        {selectedId && (
          <>
            <ParcelDetails key={selectedId} trackingId={selectedId} onPaid={reload} />
            <Button
              size="sm"
              variant="outline"
              className="gap-1"
              nativeButton={false}
              render={<Link href={`/sender/track/${selectedId}`} />}
            >
              Open as a page
              <ArrowUpRight size={14} aria-hidden="true" />
            </Button>
          </>
        )}
      </DetailSheet>
    </div>
  );
}
