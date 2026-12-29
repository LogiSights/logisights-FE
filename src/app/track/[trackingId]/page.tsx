import type { Metadata } from "next";
import { PublicTracker } from "@/components/tracking/public-tracker";

// One person's parcel does not belong in search results.
export const metadata: Metadata = { title: "Your parcel | LogiSight", robots: { index: false, follow: false } };

export default async function Page({ params }: PageProps<"/track/[trackingId]">) {
  const { trackingId } = await params;
  return <PublicTracker trackingId={decodeURIComponent(trackingId).toUpperCase()} />;
}
