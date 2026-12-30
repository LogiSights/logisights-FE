"use client";

import Link from "next/link";
import { Copy, Printer } from "lucide-react";
import { toast } from "sonner";
import { DetailField, DetailSection } from "@/components/shared/detail-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { useApi } from "@/lib/api/use-api";
import { trackingPath } from "@/lib/tracking-id";
import type { Parcel } from "@/types/models";

/** What the sender passes on so the parcel can be followed and handed over. */
export function HandoverDetails({ parcel }: { parcel: Parcel }) {
  const { data } = useApi<{ pin: string }>(`/parcels/${encodeURIComponent(parcel.trackingId)}/pin`);

  // A recipient who pays hears from us only when we really have a parcel for them.
  const wasTold = parcel.feePayer === "RECIPIENT" ? parcel.status !== "PENDING" : parcel.paid;

  async function handleCopy() {
    const link = window.location.origin + trackingPath(parcel.trackingId);
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Tracking link copied");
    } catch {
      // Refused, or the page is not on a secure address.
      toast.info(link);
    }
  }

  return (
    <DetailSection title="For the recipient">
      <DetailField
        label="Delivery PIN"
        value={<span className="font-heading text-xl tracking-[0.2em] tabular-nums">{data?.pin ?? "-"}</span>}
      />
      <p className="text-sm text-muted-foreground">
        {!parcel.recipientEmail
          ? "Send this to the recipient. They need it to receive the parcel, and we have no email address for them."
          : wasTold
            ? "We emailed this to the recipient. They give it to us when they receive the parcel."
            : parcel.feePayer === "RECIPIENT"
              ? "We email this to the recipient once we have collected the parcel."
              : "We email this to the recipient once the parcel is paid."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={handleCopy}>
          <Copy aria-hidden="true" />
          Copy tracking link
        </Button>
        <Link
          href={`/sender/track/${encodeURIComponent(parcel.trackingId)}/label`}
          className={buttonVariants({ size: "sm", variant: "outline" })}
        >
          <Printer aria-hidden="true" />
          Print label
        </Link>
      </div>
    </DetailSection>
  );
}
