"use client";

import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS } from "@/lib/labels";
import type { FlaggedParcel } from "@/types/models";

const REFRESH_MS = 60_000;

/** Bookings that look unusual. A flag is only a hint, so the parcel keeps moving either way. */
export function FlaggedParcels() {
  const { data: flags, reload } = useApi<FlaggedParcel[]>("/admin/flags", REFRESH_MS);
  const { run, isBusy } = useAction();

  if (!flags || flags.length === 0) return null;

  async function handleClear({ parcel }: FlaggedParcel) {
    await run(() => api(`/admin/flags/${parcel.id}/clear`, "POST"), `${parcel.trackingId} cleared`);
    reload();
  }

  return (
    <section className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-warning/50 bg-card p-4">
      <div>
        <h2 className="font-heading text-lg font-bold">Worth a check ({flags.length})</h2>
        <p className="text-[15px] text-muted-foreground">
          These bookings look unusual. They are not blocked. Clear each one once you have checked it.
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {flags.map((flag) => (
          <li key={flag.parcel.id} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
            <div className="flex min-w-0 flex-col gap-0.5 text-[15px]">
              <span className="font-medium">
                {flag.parcel.trackingId}, {CITY_LABELS[flag.parcel.originCity]} to {CITY_LABELS[flag.parcel.city]}
              </span>
              <span className="text-muted-foreground">
                {flag.senderName ?? "Unknown sender"}. {flag.reasons.join(". ")}
              </span>
            </div>
            <Button size="sm" variant="outline" disabled={isBusy} onClick={() => handleClear(flag)}>
              Clear
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
