"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import type { Dispatch } from "@/types/models";

const REFRESH_MS = 30_000;

/** The switch for automatic driver assignment, and how many parcels it could not place. */
export function AutoAssign() {
  const { data: dispatch, reload } = useApi<Dispatch>("/admin/dispatch", REFRESH_MS);
  const { run, isBusy } = useAction();

  if (!dispatch) return null;
  const { autoAssign, maxOpenParcels, waitingParcels } = dispatch;

  async function handleChange(next: boolean) {
    await run(
      () => api("/admin/dispatch", "PATCH", { autoAssign: next }),
      next ? "Parcels are assigned automatically" : "You assign every parcel by hand"
    );
    reload();
  }

  return (
    <section className="flex items-start justify-between gap-4 rounded-[var(--radius-card)] border border-border bg-card p-4">
      <div className="flex flex-col gap-1 text-sm">
        <Label htmlFor="autoAssign" className="font-heading font-semibold">
          Assign drivers automatically
        </Label>
        <p className="text-muted-foreground">
          {autoAssign
            ? `Paid parcels go to the online driver in the same city with the fewest parcels, up to ${maxOpenParcels} each.`
            : "Off. Paid parcels wait until you choose a driver."}
        </p>
        {waitingParcels > 0 && (
          <p>
            {waitingParcels === 1 ? "1 parcel is" : `${waitingParcels} parcels are`} waiting
            {autoAssign ? " because no driver there is online with room." : "."}
          </p>
        )}
      </div>
      <Switch id="autoAssign" checked={autoAssign} disabled={isBusy} onCheckedChange={handleChange} />
    </section>
  );
}
