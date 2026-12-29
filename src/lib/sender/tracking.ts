import { CITY_LABELS, STATUS_LABELS } from "@/lib/labels";
import type { City, Parcel, ParcelStatus, PublicTracking } from "@/types/models";

type Tracked = Pick<Parcel, "status" | "pickupPointId"> | Pick<PublicTracking, "status" | "toPickupPoint">;

export interface ParcelRoute {
  from: City;
  to: City;
  marker?: City;
  isLineActive: boolean;
}

export const WHOLE_NETWORK: ParcelRoute = { from: "KISUMU", to: "MOMBASA", isLineActive: true };

function goesToPickupPoint(parcel: Tracked): boolean {
  return "toPickupPoint" in parcel ? parcel.toPickupPoint : parcel.pickupPointId !== null;
}

function stepStatuses(parcel: Tracked): ParcelStatus[] {
  const lastLeg = goesToPickupPoint(parcel) ? "READY_FOR_PICKUP" : "OUT_FOR_DELIVERY";
  return ["PENDING", "COLLECTED", "IN_TRANSIT", lastLeg, "DELIVERED"];
}

/** The steps a parcel goes through and how far it has come. A failed parcel stays at its last good step. */
export function trackingProgress(
  parcel: Tracked,
  history: { status: ParcelStatus }[] = []
) {
  const statuses = stepStatuses(parcel);
  const failed = parcel.status === "FAILED";
  const reached = failed
    ? (history.findLast((entry) => entry.status !== "FAILED")?.status ?? "PENDING")
    : parcel.status;
  // A parcel that has arrived in the city, or is on its way to a pickup point, is still in transit.
  const step = statuses.includes(reached) ? reached : "IN_TRANSIT";
  return {
    statuses,
    steps: statuses.map((status) => (status === "PENDING" ? "Booked" : STATUS_LABELS[status])),
    currentIndex: statuses.indexOf(step),
    failed,
  };
}

export function isMoving({ status }: Pick<Parcel, "status">): boolean {
  return status !== "PENDING" && status !== "DELIVERED" && status !== "FAILED";
}

export function parcelHeadline(parcel: Tracked & Pick<Parcel, "city">): string {
  const headlines: Record<ParcelStatus, string> = {
    PENDING: "Your parcel is booked",
    COLLECTED: "We have your parcel",
    IN_TRANSIT: `Your parcel is on its way to ${CITY_LABELS[parcel.city]}`,
    ARRIVED: `Your parcel has arrived in ${CITY_LABELS[parcel.city]}`,
    OUT_FOR_DELIVERY: goesToPickupPoint(parcel)
      ? "Your parcel is on its way to the pickup point"
      : "Your parcel is out for delivery",
    READY_FOR_PICKUP: "Your parcel is ready to pick up",
    DELIVERED: "Your parcel was delivered",
    FAILED: "We could not deliver your parcel",
  };
  return headlines[parcel.status];
}

/** Marks a city only when the parcel is in it. Between cities the line shows the route, not a position. */
export function parcelRoute({ status, originCity, city }: Pick<Parcel, "status" | "originCity" | "city">): ParcelRoute {
  const route = { from: originCity, to: city, isLineActive: status !== "PENDING" };
  if (status === "PENDING" || status === "COLLECTED") return { ...route, marker: originCity };
  if (status === "IN_TRANSIT" || status === "FAILED") return route;
  return { ...route, marker: city };
}
