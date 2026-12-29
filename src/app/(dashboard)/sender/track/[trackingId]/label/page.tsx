import type { Metadata } from "next";
import { ParcelLabel } from "@/components/dashboard/sender/parcel-label";

export const metadata: Metadata = { title: "Parcel label | LogiSight" };

export default async function Page({ params }: PageProps<"/sender/track/[trackingId]/label">) {
  const { trackingId } = await params;
  return <ParcelLabel trackingId={decodeURIComponent(trackingId)} />;
}
