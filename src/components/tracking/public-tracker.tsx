"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api/use-api";
import { describeEstimate } from "@/lib/estimate";
import { CITY_LABELS } from "@/lib/labels";
import { trackingProgress } from "@/lib/sender/tracking";
import { cn } from "@/lib/utils";
import type { ParcelStatus, PublicTracking } from "@/types/models";
import { TrackingShell, type TrackedRoute } from "./tracking-shell";

const REFRESH_MS = 60_000;

function headline({ status, city, toPickupPoint }: PublicTracking): string {
  const headlines: Record<ParcelStatus, string> = {
    PENDING: "Your parcel is booked",
    COLLECTED: "We have your parcel",
    IN_TRANSIT: `Your parcel is on its way to ${CITY_LABELS[city]}`,
    OUT_FOR_DELIVERY: toPickupPoint
      ? "Your parcel is on its way to the pickup point"
      : "Your parcel is out for delivery",
    READY_FOR_PICKUP: "Your parcel is ready to pick up",
    DELIVERED: "Your parcel was delivered",
    FAILED: "We could not deliver your parcel",
  };
  return headlines[status];
}

/** Marks a city only when the parcel is in it. Between cities the line shows the route, not a position. */
function routeOf({ status, originCity, city }: PublicTracking): TrackedRoute {
  const route = { from: originCity, to: city, isLineActive: status !== "PENDING" };
  if (status === "PENDING" || status === "COLLECTED") return { ...route, marker: originCity };
  if (status === "IN_TRANSIT" || status === "FAILED") return route;
  return { ...route, marker: city };
}

function Steps({ parcel }: { parcel: PublicTracking }) {
  const { steps, statuses, currentIndex, failed } = trackingProgress(parcel, parcel.updates);
  const reachedAt = (status: ParcelStatus) => parcel.updates.findLast((update) => update.status === status)?.at;

  return (
    <ol>
      {steps.map((step, index) => {
        const isReached = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const at = isReached ? reachedAt(statuses[index]) : undefined;
        return (
          <li key={step} aria-current={isCurrent ? "step" : undefined} className="relative flex h-12 items-center gap-4">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn("absolute top-1/2 left-[9px] h-12 w-2", index < currentIndex ? "bg-primary" : "bg-border")}
              />
            )}
            <span className="relative flex w-6.5 shrink-0 justify-center">
              <span
                aria-hidden="true"
                className={cn(
                  "rounded-full border-3",
                  isCurrent ? "size-6.5 border-6 border-secondary bg-primary" : "size-4",
                  !isCurrent && (isReached ? "border-secondary bg-secondary" : "border-input bg-card"),
                  isCurrent && failed && "border-destructive bg-card"
                )}
              />
            </span>
            <span
              className={cn(
                "flex-1",
                isCurrent ? "text-lg font-extrabold" : "font-semibold",
                !isReached && "text-muted-foreground"
              )}
            >
              {step}
            </span>
            {at && (
              <time dateTime={at} className="text-[15px] text-muted-foreground">
                {format(new Date(at), "EEE d MMM, HH:mm")}
              </time>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function PublicTracker({ trackingId }: { trackingId: string }) {
  const { data: parcel, error, reload } = useApi<PublicTracking>(
    `/public/track/${encodeURIComponent(trackingId)}`,
    REFRESH_MS
  );

  if (!parcel) {
    return (
      <TrackingShell reference={trackingId}>
        {error ? (
          <div role="alert" className="flex flex-col gap-5">
            <h1 className="text-[34px] leading-[1.03] font-extrabold tracking-tight text-balance">{error}</h1>
            <p className="text-[17px] leading-relaxed text-muted-foreground">
              Check the tracking ID on the label or in the message we sent you.
            </p>
            <Button size="xl" onClick={reload}>
              Try again
            </Button>
            <Link href="/track" className="font-bold text-secondary underline underline-offset-3">
              Track another parcel
            </Link>
          </div>
        ) : (
          <p role="status" className="text-[17px] text-muted-foreground">
            Finding your parcel
          </p>
        )}
      </TrackingShell>
    );
  }

  const isOnItsWay = !["READY_FOR_PICKUP", "DELIVERED", "FAILED"].includes(parcel.status);
  const estimate = isOnItsWay ? describeEstimate(parcel) : null;

  return (
    <TrackingShell route={routeOf(parcel)} reference={parcel.trackingId}>
      <div className="flex flex-col gap-2.5">
        <h1 className="text-[34px] leading-[1.03] font-extrabold tracking-tight text-balance lg:text-[44px]">
          {headline(parcel)}
        </h1>
        {estimate && <p className="text-[17px] leading-snug text-pretty">Estimated arrival {estimate}.</p>}
        {parcel.status === "FAILED" && (
          <p className="text-[17px] leading-snug text-pretty">
            We will try again. The sender can see what happened.
          </p>
        )}
      </div>
      <Steps parcel={parcel} />
      {parcel.status !== "DELIVERED" && (
        <p className="rounded-[16px] bg-accent px-4 py-3 text-[15px] leading-relaxed">
          <strong>Keep your delivery PIN ready.</strong> Give it to the{" "}
          {parcel.toPickupPoint ? "pickup agent" : "driver"} only when they have your parcel in front of you. No
          PIN? Ask the person who sent the parcel.
        </p>
      )}
    </TrackingShell>
  );
}
