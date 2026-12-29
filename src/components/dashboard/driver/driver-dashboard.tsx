"use client";

import { useState } from "react";
import { MapPin, Package, Phone, ScanLine, Store } from "lucide-react";
import { toast } from "sonner";
import { PinScreen } from "@/components/look/pin-screen";
import { ScanDialog } from "@/components/look/scan-dialog";
import { DetailField, DetailFieldGrid, DetailSection, DetailSheet } from "@/components/shared/detail-sheet";
import { LoadState } from "@/components/shared/load-state";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { useAuth } from "@/lib/auth/auth-context";
import { CITY_LABELS, destinationOf, PARCEL_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";
import { driverNextStep, isOpenTask, NEXT_STATUSES } from "@/lib/parcel-status";
import type { DriverSummary, Parcel, ParcelStatus } from "@/types/models";

const REFRESH_MS = 30_000;

type Move = (parcel: Parcel, status: ParcelStatus, note?: string) => Promise<boolean>;

function NextStepButton({ parcel, isBusy, onMove }: { parcel: Parcel; isBusy: boolean; onMove: Move }) {
  const next = driverNextStep(parcel);
  if (!next) {
    return <span className="text-xs text-muted-foreground">The pickup agent checks it in</span>;
  }
  return (
    <Button size="sm" disabled={isBusy} onClick={() => onMove(parcel, next.status)}>
      {next.label}
    </Button>
  );
}

function ProblemForm({ parcel, isBusy, onMove }: { parcel: Parcel; isBusy: boolean; onMove: Move }) {
  const [reason, setReason] = useState("");
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await onMove(parcel, "FAILED", reason.trim())) setReason("");
      }}
    >
      <Label htmlFor="reason">What went wrong?</Label>
      <Input
        id="reason"
        value={reason}
        placeholder="For example, nobody was home"
        onChange={(event) => setReason(event.target.value)}
      />
      <Button type="submit" size="sm" variant="outline" disabled={isBusy || !reason.trim()}>
        Report failed delivery
      </Button>
    </form>
  );
}

export function DriverDashboard() {
  const { data: tasks, error, reload } = useApi<Parcel[]>("/driver/tasks", REFRESH_MS);
  const { data: summary, reload: reloadSummary } = useApi<DriverSummary>("/driver/earnings", REFRESH_MS);
  const { user } = useAuth();
  const { run, isBusy } = useAction();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [delivering, setDelivering] = useState<Parcel | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const openTasks = tasks?.filter(isOpenTask) ?? [];
  const selected = tasks?.find((task) => task.id === selectedId);

  async function handleToggleOnline(available: boolean) {
    await run(
      () => api("/driver/availability", "PATCH", { available }),
      available ? "You are online" : "You are offline"
    );
    reloadSummary();
  }

  const handleMove: Move = async (parcel, status, note) => {
    if (status === "DELIVERED") {
      setSelectedId(null);
      setDelivering(parcel);
      return false;
    }
    const moved = await run(
      () => api(`/driver/tasks/${parcel.id}/status`, "PATCH", { status, note }),
      `${parcel.trackingId}: ${STATUS_LABELS[status].toLowerCase()}`
    );
    // Also after a refusal, because it means the parcel is not in the state shown.
    reload();
    reloadSummary();
    return moved;
  };

  async function handleDeliver(parcel: Parcel, pin: string) {
    try {
      await api(`/driver/tasks/${parcel.id}/status`, "PATCH", { status: "DELIVERED", pin });
    } finally {
      reload();
      reloadSummary();
    }
  }

  function handleFound(trackingId: string) {
    setIsScanning(false);
    const task = tasks?.find((parcel) => parcel.trackingId === trackingId);
    if (task) setSelectedId(task.id);
    else toast.error(`${trackingId} is not one of your parcels`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-semibold">Driver dashboard</h1>
        {summary && (
          <div className="flex items-center gap-2">
            <Label htmlFor="online-toggle" className="text-sm text-muted-foreground">
              {summary.available ? "Online, taking new parcels" : "Offline, no new parcels"}
            </Label>
            <Switch
              id="online-toggle"
              checked={summary.available}
              disabled={isBusy}
              onCheckedChange={handleToggleOnline}
            />
          </div>
        )}
      </div>

      {!tasks || !summary ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard stat={{ label: "Stops left", value: openTasks.length, icon: "Truck" }} />
            <StatCard
              stat={{ label: "Delivered today", value: summary.deliveredToday, icon: "CheckCircle2" }}
            />
            <StatCard
              stat={{ label: "All deliveries", value: summary.completedDeliveries, icon: "ClipboardList" }}
            />
            <StatCard
              stat={{ label: "Total earned (Ksh)", value: summary.totalEarningsKes, icon: "Wallet" }}
            />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-sm font-semibold">Your parcels</h2>
              <Button variant="outline" className="h-10 px-4" onClick={() => setIsScanning(true)}>
                <ScanLine aria-hidden="true" />
                Scan a parcel
              </Button>
            </div>
            {openTasks.length === 0 && (
              <p className="rounded-[var(--radius-card)] border border-border bg-card p-6 text-center text-sm text-muted-foreground">
                {user?.baseCity
                  ? `No parcels to move right now. While you are online, new ones from ${CITY_LABELS[user.baseCity]} come to you.`
                  : "No parcels to move right now. Ask an admin to set your city, so new ones come to you automatically."}
              </p>
            )}
            {openTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{task.recipientName}</span>
                    <StatusBadge status={task.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      {task.pickupPointId ? (
                        <Store size={13} aria-label="Pickup point" />
                      ) : (
                        <MapPin size={13} aria-hidden="true" />
                      )}
                      {destinationOf(task)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package size={13} aria-hidden="true" />
                      {task.trackingId}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setSelectedId(task.id)}>
                    Details
                  </Button>
                  <NextStepButton parcel={task} isBusy={isBusy} onMove={handleMove} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <DetailSheet
        open={selected !== undefined}
        onOpenChange={(open) => !open && setSelectedId(null)}
        title={selected?.recipientName}
        description={selected?.trackingId}
      >
        {selected && (
          <>
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} />
              {isOpenTask(selected) && (
                <NextStepButton parcel={selected} isBusy={isBusy} onMove={handleMove} />
              )}
            </div>
            <DetailSection title="Stop">
              <DetailFieldGrid>
                <DetailField label="From" value={CITY_LABELS[selected.originCity]} />
                <DetailField
                  label={selected.pickupPointId ? "Pickup point" : "Deliver to"}
                  value={destinationOf(selected)}
                />
                <DetailField label="Weight" value={`${selected.weightKg} kg`} />
                <DetailField label="Type" value={PARCEL_TYPE_LABELS[selected.parcelType]} />
              </DetailFieldGrid>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                nativeButton={false}
                render={<a href={`tel:+${selected.recipientPhone.replace(/\D/g, "")}`} />}
              >
                <Phone size={14} aria-hidden="true" />
                Call {selected.recipientPhone}
              </Button>
            </DetailSection>
            {isOpenTask(selected) && NEXT_STATUSES[selected.status].includes("FAILED") && (
              <DetailSection title="Problem">
                <ProblemForm key={selected.id} parcel={selected} isBusy={isBusy} onMove={handleMove} />
              </DetailSection>
            )}
          </>
        )}
      </DetailSheet>

      <ScanDialog open={isScanning} onOpenChange={setIsScanning} onFound={handleFound} />

      {delivering && (
        <PinScreen
          trackingId={delivering.trackingId}
          recipientName={delivering.recipientName}
          recipientPhone={delivering.recipientPhone}
          action="Complete delivery"
          doneTitle="Delivered"
          onSubmit={(pin) => handleDeliver(delivering, pin)}
          onClose={() => setDelivering(null)}
          onProblem={() => {
            setSelectedId(delivering.id);
            setDelivering(null);
          }}
        />
      )}
    </div>
  );
}
