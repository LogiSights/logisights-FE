"use client";

import { useState } from "react";
import { MapPin, Package, Phone, ScanLine, Store } from "lucide-react";
import { toast } from "sonner";
import { HeroCard, HeroTitle, MapHero } from "@/components/look/map-hero";
import { HandoverScreens } from "@/components/look/handover-screens";
import { ScanDialog } from "@/components/look/scan-dialog";
import { DetailField, DetailFieldGrid, DetailSection, DetailSheet } from "@/components/shared/detail-sheet";
import { CashToHandIn } from "@/components/shared/cash-to-hand-in";
import { LoadState } from "@/components/shared/load-state";
import { Stats } from "@/components/shared/stats";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { useAuth } from "@/lib/auth/auth-context";
import { CITY_LABELS, destinationOf, PARCEL_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";
import { collectsPayment, ksh } from "@/lib/money";
import { parcelRoute, WHOLE_NETWORK } from "@/lib/sender/tracking";
import { driverNextStep, isOpenTask, NEXT_STATUSES, waitingFor } from "@/lib/parcel-status";
import { cn } from "@/lib/utils";
import type { DriverSummary, DriverTask, Parcel, ParcelStatus } from "@/types/models";

const REFRESH_MS = 30_000;

type Move = (parcel: Parcel, status: ParcelStatus, note?: string) => Promise<boolean>;

type TakeOver = (parcel: Parcel) => void;

const telLink = (phone: string) => `tel:+${phone.replace(/\D/g, "")}`;

function NextStepButton({
  parcel,
  isBusy,
  onMove,
  onTakeOver,
  size = "sm",
  className,
}: {
  parcel: DriverTask;
  isBusy: boolean;
  onMove: Move;
  onTakeOver: TakeOver;
  size?: "sm" | "xl";
  className?: string;
}) {
  if (parcel.handover?.taking) {
    return (
      <Button size={size} className={className} disabled={isBusy} onClick={() => onTakeOver(parcel)}>
        I have it
      </Button>
    );
  }
  const next = driverNextStep(parcel);
  if (!next) {
    return <span className="text-sm text-muted-foreground">{waitingFor(parcel)}</span>;
  }
  return (
    <Button size={size} className={className} disabled={isBusy} onClick={() => onMove(parcel, next.status)}>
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

/** Whoever this driver has to talk to next: the other driver during a handover, otherwise the recipient. */
function contactFor({ handover, recipientName, recipientPhone }: DriverTask) {
  return handover ?? { name: recipientName, phone: recipientPhone };
}

function headlineFor(task: DriverTask) {
  if (task.handover?.taking) return `Take over in ${CITY_LABELS[task.city]}`;
  return task.status === "PENDING" ? `Collect in ${CITY_LABELS[task.originCity]}` : destinationOf(task);
}

export function DriverDashboard() {
  const { data: tasks, error, reload } = useApi<DriverTask[]>("/driver/tasks", REFRESH_MS);
  const { data: summary, reload: reloadSummary } = useApi<DriverSummary>("/driver/earnings", REFRESH_MS);
  const { user } = useAuth();
  const { run, isBusy } = useAction();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [delivering, setDelivering] = useState<Parcel | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const openTasks = tasks?.filter(isOpenTask) ?? [];
  // A parcel already out for delivery comes before one still to collect.
  const current = openTasks.find(({ status }) => status === "OUT_FOR_DELIVERY") ?? openTasks[0];
  const later = openTasks.filter((task) => task !== current);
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

  const handleTakeOver: TakeOver = async (parcel) => {
    await run(() => api(`/driver/tasks/${parcel.id}/take-over`, "POST"), `${parcel.trackingId} is yours now`);
    reload();
  };

  async function handleDeliver(parcel: Parcel, pin: string, cashReceived: boolean) {
    try {
      await api(`/driver/tasks/${parcel.id}/status`, "PATCH", { status: "DELIVERED", pin, cashReceived });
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
      {!tasks || !summary ? (
        <LoadState error={error} onRetry={reload} />
      ) : (
        <>
          <MapHero route={current ? parcelRoute(current) : WHOLE_NETWORK}>
            <HeroCard>
              <div className="flex items-center justify-between gap-3 border-b-2 border-muted pb-4">
                <Label htmlFor="online-toggle">
                  {summary.available ? "Online, taking new parcels" : "Offline, no new parcels"}
                </Label>
                <Switch
                  id="online-toggle"
                  checked={summary.available}
                  disabled={isBusy}
                  onCheckedChange={handleToggleOnline}
                />
              </div>
              {current ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-muted-foreground">{current.trackingId}</span>
                    <StatusBadge status={current.status} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <HeroTitle>{headlineFor(current)}</HeroTitle>
                    <p className="text-[15px] text-muted-foreground">
                      {current.handover?.taking && `Meet ${current.handover.name}, who drove it there. `}
                      {(current.status === "PENDING" || current.handover?.taking) && `To ${destinationOf(current)}. `}
                      For {current.recipientName}, {PARCEL_TYPE_LABELS[current.parcelType].toLowerCase()},{" "}
                      {current.weightKg} kg
                    </p>
                    {collectsPayment(current, current.handover?.taking) && (
                      <p className="text-[15px] font-bold">Collect {ksh(current.toCollectKes)} at the door</p>
                    )}
                  </div>
                  <NextStepButton
                    parcel={current}
                    isBusy={isBusy}
                    onMove={handleMove}
                    onTakeOver={handleTakeOver}
                    size="xl"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={telLink(contactFor(current).phone)}
                      className={cn(buttonVariants({ variant: "secondary" }), "min-w-0")}
                    >
                      <Phone aria-hidden="true" />
                      <span className="truncate">Call {contactFor(current).name}</span>
                    </a>
                    <Button variant="outline" onClick={() => setSelectedId(current.id)}>
                      Details
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <HeroTitle>No parcels to move right now</HeroTitle>
                  <p className="text-[15px] leading-snug text-pretty">
                    {user?.baseCity
                      ? `While you are online, new ones from ${CITY_LABELS[user.baseCity]} come to you.`
                      : "Ask an admin to set your city, so new ones come to you automatically."}
                  </p>
                </>
              )}
            </HeroCard>
          </MapHero>

          <Stats
            items={[
              { label: "Stops left", value: openTasks.length },
              { label: "Finished today", value: summary.deliveredToday },
              { label: "All finished", value: summary.completedDeliveries },
              { label: "Total earned (Ksh)", value: summary.totalEarningsKes },
            ]}
          />

          <CashToHandIn amountKes={summary.cashHeldKes} />

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-tight">
                {later.length > 0 ? "Your other parcels" : "Got a parcel in your hand?"}
              </h2>
              <Button variant="outline" onClick={() => setIsScanning(true)}>
                <ScanLine aria-hidden="true" />
                Scan a parcel
              </Button>
            </div>
            {later.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{task.recipientName}</span>
                    <StatusBadge status={task.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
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
                    {collectsPayment(task, task.handover?.taking) && (
                      <span className="font-semibold text-foreground">Collect {ksh(task.toCollectKes)}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setSelectedId(task.id)}>
                    Details
                  </Button>
                  <NextStepButton
                    parcel={task}
                    isBusy={isBusy}
                    onMove={handleMove}
                    onTakeOver={handleTakeOver}
                  />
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
            <div className="flex items-center justify-between gap-4">
              <StatusBadge status={selected.status} />
              {isOpenTask(selected) && (
                <NextStepButton
                  parcel={selected}
                  isBusy={isBusy}
                  onMove={handleMove}
                  onTakeOver={handleTakeOver}
                />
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
                {collectsPayment(selected, selected.handover?.taking) && (
                  <DetailField label="To collect" value={ksh(selected.toCollectKes)} />
                )}
              </DetailFieldGrid>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                nativeButton={false}
                render={<a href={telLink(contactFor(selected).phone)} />}
              >
                <Phone size={14} aria-hidden="true" />
                Call {contactFor(selected).name}
              </Button>
            </DetailSection>
            {isOpenTask(selected) && !selected.handover?.taking && NEXT_STATUSES[selected.status].includes("FAILED") && (
              <DetailSection title="Problem">
                <ProblemForm key={selected.id} parcel={selected} isBusy={isBusy} onMove={handleMove} />
              </DetailSection>
            )}
          </>
        )}
      </DetailSheet>

      <ScanDialog open={isScanning} onOpenChange={setIsScanning} onFound={handleFound} />

      {delivering && (
        <HandoverScreens
          toCollectKes={delivering.toCollectKes}
          onPaid={reload}
          trackingId={delivering.trackingId}
          recipientName={delivering.recipientName}
          recipientPhone={delivering.recipientPhone}
          action="Complete delivery"
          doneTitle="Delivered"
          onSubmit={(pin, cashReceived) => handleDeliver(delivering, pin, cashReceived)}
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
