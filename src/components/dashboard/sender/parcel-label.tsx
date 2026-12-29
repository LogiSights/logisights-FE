"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Look } from "@/components/look/look";
import { QrCode } from "@/components/look/qr-code";
import { LoadState } from "@/components/shared/load-state";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS, destinationOf, PARCEL_TYPE_LABELS } from "@/lib/labels";
import { trackingPath } from "@/lib/tracking-id";
import type { Parcel } from "@/types/models";

/** Leaves out phone numbers, because anyone who handles the parcel can read its label. */
export function ParcelLabel({ trackingId }: { trackingId: string }) {
  const { data: parcel, error, reload } = useApi<Parcel>(`/parcels/${encodeURIComponent(trackingId)}`);

  if (!parcel) return <LoadState error={error} onRetry={reload} />;

  const link = window.location.origin + trackingPath(parcel.trackingId);

  return (
    <div className="flex flex-col gap-6">
      {/* Fits an A6 label. */}
      <style>{"@page { margin: 6mm }"}</style>
      <div className="flex items-center gap-2 print:hidden">
        <Button
          size="icon-sm"
          variant="ghost"
          nativeButton={false}
          render={
            <Link href={`/sender/track/${encodeURIComponent(trackingId)}`} aria-label="Back to the parcel" />
          }
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Button>
        <h1 className="font-heading text-[32px] leading-tight font-extrabold tracking-tight">Label for {parcel.trackingId}</h1>
      </div>

      <Look className="min-h-0 flex-none items-start gap-5 bg-transparent">
        <article className="w-full max-w-[420px] break-inside-avoid overflow-hidden rounded-[22px] border-2 border-foreground bg-white text-black print:rounded-none">
          <header className="flex items-baseline justify-between border-b-2 border-foreground px-5 py-3">
            <span className="font-heading text-xl font-extrabold tracking-tight">LogiSight</span>
            <span className="font-bold">
              {PARCEL_TYPE_LABELS[parcel.parcelType]}, {parcel.weightKg} kg
            </span>
          </header>
          <div className="flex flex-col items-center gap-1 px-5 pt-5 pb-3">
            <QrCode
              value={link}
              label={`QR code that opens tracking for ${parcel.trackingId}`}
              className="w-full max-w-64 print:max-w-40"
            />
            <p className="font-heading text-[34px] font-extrabold print:text-[28px] tracking-tight">{parcel.trackingId}</p>
          </div>
          <dl className="grid grid-cols-2 border-t-2 border-foreground">
            <div className="border-r-2 border-foreground px-5 py-3">
              <dt className="text-[15px]">From</dt>
              <dd className="font-heading text-2xl font-extrabold">{CITY_LABELS[parcel.originCity]}</dd>
            </div>
            <div className="px-5 py-3">
              <dt className="text-[15px]">To</dt>
              <dd className="font-heading text-2xl font-extrabold">{CITY_LABELS[parcel.city]}</dd>
            </div>
            <div className="col-span-2 border-t-2 border-foreground px-5 py-3">
              <dt className="text-[15px]">{parcel.pickupPointId ? "Pickup point, for" : "Deliver to"}</dt>
              <dd className="text-lg leading-snug">
                <span className="font-bold">{parcel.recipientName}</span>
                <br />
                {destinationOf(parcel)}
              </dd>
            </div>
          </dl>
        </article>
        <Button size="xl" className="w-full max-w-[420px] print:hidden" onClick={() => window.print()}>
          <Printer className="size-5" aria-hidden="true" />
          Print label
        </Button>
      </Look>
    </div>
  );
}
