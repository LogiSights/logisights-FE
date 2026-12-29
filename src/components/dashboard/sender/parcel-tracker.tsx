import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParcelDetails } from "./parcel-details";

export function ParcelTracker({ trackingId }: { trackingId: string }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Button
          size="icon-sm"
          variant="ghost"
          nativeButton={false}
          render={<Link href="/sender" aria-label="Back to dashboard" />}
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Button>
        <h1 className="font-heading text-[32px] leading-tight font-extrabold tracking-tight">Parcel {trackingId}</h1>
      </div>
      <div className="flex flex-col gap-6 rounded-[var(--radius-card)] bg-card p-4 sm:p-6">
        <ParcelDetails trackingId={trackingId} />
      </div>
    </div>
  );
}
