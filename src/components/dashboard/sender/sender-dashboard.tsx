"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Package, ArrowUpRight } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApi } from "@/lib/api/use-api";
import { destinationOf, STATUS_LABELS } from "@/lib/labels";
import { isMoving, trackingProgress } from "@/lib/sender/tracking";
import type { Parcel, ParcelStatus } from "@/types/models";
import { ParcelDetails } from "./parcel-details";
import { StatusTimeline } from "./status-timeline";

const REFRESH_MS = 60_000;
const STATUS_FILTERS = { ALL: "All statuses", ...STATUS_LABELS };

function toStats(parcels: Parcel[]) {
  const count = (matches: (parcel: Parcel) => boolean) => parcels.filter(matches).length;
  return [
    { label: "All parcels", value: parcels.length, icon: "ClipboardList" },
    { label: "On the way", value: count(isMoving), icon: "Truck" },
    { label: "Delivered", value: count((parcel) => parcel.status === "DELIVERED"), icon: "CheckCircle2" },
    {
      label: "To pay",
      value: count((parcel) => !parcel.paid && parcel.status === "PENDING"),
      icon: "Wallet",
    },
  ];
}

export function SenderDashboard() {
  const { data: parcels, error, reload } = useApi<Parcel[]>("/parcels", REFRESH_MS);
  const [statusFilter, setStatusFilter] = useState<ParcelStatus | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredParcels = useMemo(
    () => (parcels ?? []).filter((parcel) => statusFilter === "ALL" || parcel.status === statusFilter),
    [parcels, statusFilter]
  );
  const activeParcel = parcels?.find(isMoving);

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
        const needsPayment = !row.paid && row.status === "PENDING";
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-semibold">Sender dashboard</h1>
        <Button className="gap-1.5" nativeButton={false} render={<Link href="/sender/book" />}>
          <Package size={16} aria-hidden="true" />
          Book a parcel
        </Button>
      </div>

      {!parcels ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {toStats(parcels).map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </div>

          {activeParcel && (
            <div className="rounded-[var(--radius-card)] border border-border bg-card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-heading text-sm font-semibold">
                  On the way &middot; {activeParcel.trackingId}
                </h2>
                <Button size="sm" variant="ghost" onClick={() => setSelectedId(activeParcel.trackingId)}>
                  View details
                </Button>
              </div>
              <StatusTimeline {...trackingProgress(activeParcel)} />
            </div>
          )}

          <div>
            <h2 className="mb-3 font-heading text-sm font-semibold">Parcel history</h2>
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
                <Select
                  items={STATUS_FILTERS}
                  value={statusFilter}
                  onValueChange={(value) => setStatusFilter(value as ParcelStatus | "ALL")}
                >
                  <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_FILTERS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
