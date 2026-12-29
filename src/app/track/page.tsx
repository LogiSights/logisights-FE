import type { Metadata } from "next";
import { TrackForm } from "@/components/tracking/track-form";
import { TrackingShell } from "@/components/tracking/tracking-shell";

export const metadata: Metadata = {
  title: "Track a parcel | LogiSight",
  description: "See where your LogiSight parcel is. No account needed.",
};

export default function TrackPage() {
  return (
    <TrackingShell back={{ href: "/", label: "Back to home" }}>
      <h1 className="text-[26px] leading-[1.03] font-extrabold tracking-tight lg:text-[32px]">Track a parcel</h1>
      <TrackForm />
    </TrackingShell>
  );
}
