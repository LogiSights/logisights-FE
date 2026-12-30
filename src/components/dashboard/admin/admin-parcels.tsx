"use client";

import { useState } from "react";
import { format } from "date-fns";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { DetailField, DetailFieldGrid, DetailSection, DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { OptionsSelect } from "@/components/shared/options-select";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { rankDrivers } from "@/lib/admin/drivers";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS, destinationOf, STATUS_LABELS } from "@/lib/labels";
import { ksh, paymentLabel } from "@/lib/money";
import { canAssignDriver, chosenDriverId, driverCity, nextStatuses } from "@/lib/parcel-status";
import { FlaggedParcels } from "./flagged-parcels";
import { AutoAssign } from "./auto-assign";
import type { AdminDriver, AdminParcel, AdminParcelPage, City, ParcelStatus } from "@/types/models";

const REFRESH_MS = 30_000;
/** Delivered needs one too, because an admin does it without the recipient's PIN. */
const NEEDS_REASON: ParcelStatus[] = ["FAILED", "DELIVERED"];
const PAGE_SIZE = 25;
const STATUS_FILTERS = { ALL: "All statuses", ...STATUS_LABELS };
const CITY_FILTERS = { ALL: "All destinations", ...CITY_LABELS };

function driverLabel({ name, baseCity, available, openParcels, cashHeldKes }: AdminDriver) {
  const cash = cashHeldKes > 0 ? `, holds ${ksh(cashHeldKes)}` : "";
  return `${name}, ${baseCity ? CITY_LABELS[baseCity] : "no city"}, ${available ? "online" : "offline"}, ${openParcels} open${cash}`;
}

function AssignDriver({ item, onDone }: { item: AdminParcel; onDone: () => void }) {
  const { data: drivers, error, reload } = useApi<AdminDriver[]>("/admin/drivers");
  const { run, isBusy } = useAction();
  const { parcel } = item;
  const chosenId = chosenDriverId(parcel);
  const isTakeover = parcel.status === "ARRIVED";
  const [driverId, setDriverId] = useState<string | null>(chosenId);

  if (!drivers) return <LoadState error={error} onRetry={reload} />;

  const ranked = rankDrivers(drivers, driverCity(parcel));

  async function handleAssign() {
    const driver = drivers?.find(({ id }) => id === driverId);
    await run(
      () => api(`/admin/parcels/${parcel.id}/assign-driver`, "PATCH", { driverId }),
      `${parcel.trackingId} assigned to ${driver?.name}`
    );
    onDone();
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="driver">{isTakeover ? `Driver in ${CITY_LABELS[parcel.city]}` : "Driver"}</Label>
      {isTakeover && (
        <p className="text-sm text-muted-foreground">
          {item.driverName} has it now. Choose who takes it to the door, or choose {item.driverName} to let them
          finish the trip.
        </p>
      )}
      {chosenId && item.autoAssigned && (
        <p className="text-sm text-muted-foreground">
          Picked automatically. You can change it until they {isTakeover ? "take over" : "collect it"}.
        </p>
      )}
      <OptionsSelect
        id="driver"
        placeholder={drivers.length === 0 ? "No active drivers" : "Choose a driver"}
        options={Object.fromEntries(ranked.map((driver) => [driver.id, driverLabel(driver)]))}
        value={driverId}
        onChange={setDriverId}
      />
      <Button
        size="sm"
        disabled={isBusy || !driverId || driverId === chosenId}
        onClick={handleAssign}
      >
        {chosenId ? "Change driver" : "Assign driver"}
      </Button>
    </div>
  );
}

function ChangeStatus({ item, onDone }: { item: AdminParcel; onDone: () => void }) {
  const { run, isBusy } = useAction();
  const [status, setStatus] = useState<ParcelStatus | null>(null);
  const [note, setNote] = useState("");
  const [cashReceived, setCashReceived] = useState(false);
  const { parcel } = item;
  const needsCash = status === "DELIVERED" && parcel.toCollectKes > 0;
  const needsReason = status !== null && NEEDS_REASON.includes(status);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    await run(
      () => api(`/admin/parcels/${parcel.id}/status`, "PATCH", {
          status,
          note: note.trim() || null,
          cashReceived: needsCash && cashReceived,
        }),
      `${parcel.trackingId} updated`
    );
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Label htmlFor="status">New status</Label>
      <OptionsSelect
        id="status"
        placeholder="Choose a status"
        options={Object.fromEntries(nextStatuses(parcel).map((next) => [next, STATUS_LABELS[next]]))}
        value={status}
        onChange={(value) => setStatus(value as ParcelStatus)}
      />
      <Label htmlFor="note">{needsReason ? "Reason" : "Note (optional)"}</Label>
      <Input id="note" value={note} onChange={(event) => setNote(event.target.value)} />
      {needsCash && (
        <div className="flex items-center gap-2 py-1">
          <Switch id="cashReceived" checked={cashReceived} onCheckedChange={setCashReceived} />
          <Label htmlFor="cashReceived">The recipient paid {ksh(parcel.toCollectKes)} in cash</Label>
        </div>
      )}
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={isBusy || !status || (needsReason && !note.trim()) || (needsCash && !cashReceived)}
      >
        Update status
      </Button>
    </form>
  );
}

export function AdminParcels() {
  const [status, setStatus] = useState<ParcelStatus | "ALL">("ALL");
  const [city, setCity] = useState<City | "ALL">("ALL");
  const [needsDriver, setNeedsDriver] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<AdminParcel | null>(null);

  const query = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE) });
  // Parcels that need a driver are pending or arrived, so this replaces the status filter.
  if (needsDriver) query.set("needsDriver", "true");
  else if (status !== "ALL") query.set("status", status);
  if (city !== "ALL") query.set("city", city);
  const { data, error, reload } = useApi<AdminParcelPage>(`/admin/parcels?${query}`, REFRESH_MS);

  const lastPage = data ? Math.max(0, Math.ceil(data.total / PAGE_SIZE) - 1) : 0;
  const current = data?.items.find(({ parcel }) => parcel.id === selected?.parcel.id) ?? selected;

  /** Closes the sheet too, because a changed parcel can drop out of the filtered list. */
  function handleChanged() {
    reload();
    setSelected(null);
  }

  const columns: DataTableColumn<AdminParcel>[] = [
    { key: "trackingId", header: "Tracking ID", accessor: ({ parcel }) => parcel.trackingId },
    {
      key: "route",
      header: "Route",
      accessor: ({ parcel }) => `${CITY_LABELS[parcel.originCity]} to ${CITY_LABELS[parcel.city]}`,
    },
    { key: "sender", header: "Sender", accessor: (row) => row.senderName ?? "-" },
    { key: "driver", header: "Driver", accessor: (row) => [row.driverName, row.nextDriverName].filter(Boolean).join(", then ") || "-" },
    { key: "paid", header: "Payment", accessor: ({ parcel }) => paymentLabel(parcel) },
    { key: "status", header: "Status", accessor: ({ parcel }) => <StatusBadge status={parcel.status} /> },
    {
      key: "action",
      header: "",
      accessor: (row) => {
        const canAssign = canAssignDriver(row.parcel) && !chosenDriverId(row.parcel);
        return (
          <Button size="sm" variant={canAssign ? "default" : "outline"} onClick={() => setSelected(row)}>
            {canAssign ? "Assign" : "Details"}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-[25px] leading-tight font-extrabold tracking-tight">Parcels</h1>

      <AutoAssign />
      <FlaggedParcels />

      <div className="flex flex-wrap items-center gap-3">
        <OptionsSelect
          label="Filter by status"
          className="w-full sm:w-44"
          options={STATUS_FILTERS}
          value={needsDriver ? "ALL" : status}
          onChange={(value) => {
            setStatus(value);
            setNeedsDriver(false);
            setPage(0);
          }}
        />
        <OptionsSelect
          label="Filter by destination"
          className="w-full sm:w-44"
          options={CITY_FILTERS}
          value={city}
          onChange={(value) => {
            setCity(value);
            setPage(0);
          }}
        />
        <div className="flex items-center gap-2">
          <Switch
            id="needsDriver"
            checked={needsDriver}
            onCheckedChange={(checked) => {
              setNeedsDriver(checked);
              setPage(0);
            }}
          />
          <Label htmlFor="needsDriver">Needs a driver</Label>
        </div>
      </div>

      {!data ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={data.items}
            getRowId={({ parcel }) => parcel.id}
            emptyMessage={needsDriver ? "Every parcel has a driver." : "No parcels match your filters."}
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {data.total} {data.total === 1 ? "parcel" : "parcels"}
            </span>
            {lastPage > 0 && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                Page {page + 1} of {lastPage + 1}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= lastPage}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </>
      )}

      <DetailSheet
        open={current !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        title={current?.parcel.trackingId}
        description="Parcel details"
      >
        {current && (
          <>
            <div className="flex items-center justify-between">
              <StatusBadge status={current.parcel.status} />
              <span className="text-sm text-muted-foreground">{paymentLabel(current.parcel)}</span>
            </div>
            <DetailSection title="Shipment">
              <DetailFieldGrid>
                <DetailField label="From" value={CITY_LABELS[current.parcel.originCity]} />
                <DetailField label="To" value={destinationOf(current.parcel)} />
                <DetailField label="Sender" value={current.senderName ?? "-"} />
                <DetailField label="Recipient" value={current.parcel.recipientName} />
                <DetailField label="Recipient phone" value={current.parcel.recipientPhone} />
                <DetailField label="Weight" value={`${current.parcel.weightKg} kg`} />
                <DetailField label="Cost" value={ksh(current.parcel.costKes)} />
                <DetailField
                  label="Booked"
                  value={format(new Date(current.parcel.createdAt), "d MMM yyyy, HH:mm")}
                />
              </DetailFieldGrid>
            </DetailSection>
            <DetailSection title="Dispatch">
              {canAssignDriver(current.parcel) ? (
                <AssignDriver
                  key={`${current.parcel.id}-${current.parcel.status}`}
                  item={current}
                  onDone={handleChanged}
                />
              ) : current.parcel.status !== "PENDING" ? (
                <DetailField label="Driver" value={current.driverName ?? "-"} />
              ) : (
                <p className="text-sm text-muted-foreground">A driver can be assigned once it is paid.</p>
              )}
            </DetailSection>
            {nextStatuses(current.parcel).length > 0 && (
              <DetailSection title="Correct the status">
                <ChangeStatus
                  key={`${current.parcel.id}-${current.parcel.status}`}
                  item={current}
                  onDone={handleChanged}
                />
              </DetailSection>
            )}
          </>
        )}
      </DetailSheet>
    </div>
  );
}
