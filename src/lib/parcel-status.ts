import type { Parcel, ParcelStatus } from "@/types/models";

/** Mirrors ParcelStatus.next() in the API, which has the final say. */
export const NEXT_STATUSES: Record<ParcelStatus, ParcelStatus[]> = {
  PENDING: ["COLLECTED", "FAILED"],
  COLLECTED: ["IN_TRANSIT", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "FAILED"],
  IN_TRANSIT: ["OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "FAILED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "READY_FOR_PICKUP", "FAILED"],
  READY_FOR_PICKUP: ["DELIVERED", "FAILED"],
  FAILED: ["IN_TRANSIT", "OUT_FOR_DELIVERY"],
  DELIVERED: [],
};

type Task = Pick<Parcel, "status" | "originCity" | "city" | "pickupPointId">;

/** The one step a driver takes next, or null when the parcel is waiting for someone else. */
export function driverNextStep(parcel: Task): { status: ParcelStatus; label: string } | null {
  const lastLeg = parcel.pickupPointId
    ? ({ status: "OUT_FOR_DELIVERY", label: "Start trip to pickup point" } as const)
    : ({ status: "OUT_FOR_DELIVERY", label: "Start delivery" } as const);
  switch (parcel.status) {
    case "PENDING":
      return { status: "COLLECTED", label: "Mark collected" };
    case "COLLECTED":
      return parcel.originCity === parcel.city ? lastLeg : { status: "IN_TRANSIT", label: "Mark in transit" };
    case "IN_TRANSIT":
      return lastLeg;
    case "OUT_FOR_DELIVERY":
      return parcel.pickupPointId ? null : { status: "DELIVERED", label: "I'm at the door" };
    case "FAILED":
      return { status: "OUT_FOR_DELIVERY", label: "Try again" };
    default:
      return null;
  }
}

/** Whether the parcel is still the driver's to move. */
export function isOpenTask({ status }: Pick<Parcel, "status">): boolean {
  return status !== "DELIVERED" && status !== "READY_FOR_PICKUP";
}
