import { STATUS_LABELS } from "@/lib/labels";
import type { Parcel, ParcelHistoryEntry, ParcelStatus } from "@/types/models";

function stepStatuses(parcel: Pick<Parcel, "pickupPointId">): ParcelStatus[] {
  const lastLeg = parcel.pickupPointId ? "READY_FOR_PICKUP" : "OUT_FOR_DELIVERY";
  return ["PENDING", "COLLECTED", "IN_TRANSIT", lastLeg, "DELIVERED"];
}

/** The steps a parcel goes through and how far it has come. A failed parcel stays at its last good step. */
export function trackingProgress(
  parcel: Pick<Parcel, "pickupPointId" | "status">,
  history: ParcelHistoryEntry[] = []
) {
  const statuses = stepStatuses(parcel);
  const failed = parcel.status === "FAILED";
  const reached = failed
    ? (history.findLast((entry) => entry.status !== "FAILED")?.status ?? "PENDING")
    : parcel.status;
  // On its way to a pickup point, a parcel out for delivery is still in transit.
  const step = statuses.includes(reached) ? reached : "IN_TRANSIT";
  return {
    steps: statuses.map((status) => (status === "PENDING" ? "Booked" : STATUS_LABELS[status])),
    currentIndex: statuses.indexOf(step),
    failed,
  };
}

export function isMoving({ status }: Pick<Parcel, "status">): boolean {
  return status !== "PENDING" && status !== "DELIVERED" && status !== "FAILED";
}
