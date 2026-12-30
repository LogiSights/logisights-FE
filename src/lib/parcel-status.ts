import { CITY_LABELS } from "@/lib/labels";
import type { City, DriverTask, Parcel, ParcelStatus } from "@/types/models";

/** Mirrors ParcelStatus.next() in the API, which has the final say. */
export const NEXT_STATUSES: Record<ParcelStatus, ParcelStatus[]> = {
  PENDING: ["COLLECTED", "FAILED"],
  COLLECTED: ["IN_TRANSIT", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "FAILED"],
  IN_TRANSIT: ["ARRIVED", "OUT_FOR_DELIVERY", "READY_FOR_PICKUP", "FAILED"],
  ARRIVED: ["OUT_FOR_DELIVERY", "FAILED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "READY_FOR_PICKUP", "FAILED"],
  READY_FOR_PICKUP: ["DELIVERED", "FAILED"],
  FAILED: ["IN_TRANSIT", "OUT_FOR_DELIVERY"],
  DELIVERED: [],
};

type Task = Pick<Parcel, "status" | "originCity" | "city" | "pickupPointId" | "handedOver">;

/** A home delivery in another city changes drivers there. At a pickup point the agent takes over instead. */
export function needsTakeover({ originCity, city, pickupPointId, handedOver }: Omit<Task, "status">): boolean {
  return originCity !== city && !pickupPointId && !handedOver;
}

export function nextStatuses(parcel: Task): ParcelStatus[] {
  return NEXT_STATUSES[parcel.status].filter((next) => next !== "ARRIVED" || needsTakeover(parcel));
}

/** Whether an admin can choose who collects the parcel, or who takes it over. */
export function canAssignDriver(parcel: Task & Pick<Parcel, "ready">): boolean {
  return parcel.status === "PENDING" ? parcel.ready : parcel.status === "ARRIVED" && needsTakeover(parcel);
}

/** Who was chosen for the step the parcel waits for. Null when nobody was. */
export function chosenDriverId({ status, driverId, nextDriverId }: Pick<Parcel, "status" | "driverId" | "nextDriverId">) {
  return status === "ARRIVED" ? nextDriverId : driverId;
}

/** Where a driver has to be to collect the parcel or take it over. */
export function driverCity({ status, originCity, city }: Pick<Parcel, "status" | "originCity" | "city">): City {
  return status === "ARRIVED" ? city : originCity;
}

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
      return needsTakeover(parcel)
        ? { status: "ARRIVED", label: `I'm in ${CITY_LABELS[parcel.city]}` }
        : lastLeg;
    case "ARRIVED":
      return needsTakeover(parcel) ? null : lastLeg;
    case "OUT_FOR_DELIVERY":
      return parcel.pickupPointId ? null : { status: "DELIVERED", label: "I'm at the door" };
    case "FAILED":
      return { status: needsTakeover(parcel) ? "IN_TRANSIT" : "OUT_FOR_DELIVERY", label: "Try again" };
    default:
      return null;
  }
}

/** Shown to a driver who has no next step of their own. */
export function waitingFor({ status, city, handover }: Pick<DriverTask, "status" | "city" | "handover">): string {
  if (status !== "ARRIVED") return "The pickup agent checks it in";
  return handover
    ? `Hand it to ${handover.name}. It stays yours until they confirm.`
    : `We are finding a driver in ${CITY_LABELS[city]}. Keep it until then.`;
}

/** Whether the parcel is still the driver's to move. */
export function isOpenTask({ status }: Pick<Parcel, "status">): boolean {
  return status !== "DELIVERED" && status !== "READY_FOR_PICKUP";
}
