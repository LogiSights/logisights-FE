import { describe, expect, it } from "vitest";
import {
  canAssignDriver,
  chosenDriverId,
  driverCity,
  driverNextStep,
  isOpenTask,
  NEXT_STATUSES,
  nextStatuses,
  waitingFor,
} from "./parcel-status";
import type { ParcelStatus } from "@/types/models";

const task = (status: ParcelStatus, change = {}) => ({
  status,
  originCity: "NAIROBI" as const,
  city: "MOMBASA" as const,
  pickupPointId: null,
  handedOver: false,
  ...change,
});

describe("driverNextStep", () => {
  it("ends the first driver's part in the destination city", () => {
    const steps: (ParcelStatus | undefined)[] = [];
    let status: ParcelStatus | undefined = "PENDING";
    while (status) {
      status = driverNextStep(task(status))?.status;
      steps.push(status);
    }
    expect(steps).toEqual(["COLLECTED", "IN_TRANSIT", "ARRIVED", undefined]);
  });

  it("leads the driver who took over to the door", () => {
    expect(driverNextStep(task("ARRIVED", { handedOver: true }))?.status).toBe("OUT_FOR_DELIVERY");
    expect(driverNextStep(task("OUT_FOR_DELIVERY", { handedOver: true }))?.status).toBe("DELIVERED");
  });

  it("tries a failed parcel again from where that driver may start", () => {
    expect(driverNextStep(task("FAILED"))?.status).toBe("IN_TRANSIT");
    expect(driverNextStep(task("FAILED", { handedOver: true }))?.status).toBe("OUT_FOR_DELIVERY");
  });

  it("skips the trip between cities for a same-city parcel", () => {
    expect(driverNextStep(task("COLLECTED", { city: "NAIROBI" }))?.status).toBe("OUT_FOR_DELIVERY");
  });

  it("leaves the last step to the pickup agent", () => {
    expect(driverNextStep(task("IN_TRANSIT", { pickupPointId: "p1" }))?.label).toMatch(/pickup point/);
    expect(driverNextStep(task("OUT_FOR_DELIVERY", { pickupPointId: "p1" }))).toBeNull();
    expect(driverNextStep(task("READY_FOR_PICKUP", { pickupPointId: "p1" }))).toBeNull();
  });

  it("only offers moves the API allows", () => {
    for (const status of Object.keys(NEXT_STATUSES) as ParcelStatus[]) {
      const next = driverNextStep(task(status));
      if (next) expect(NEXT_STATUSES[status]).toContain(next.status);
    }
  });
});

describe("choosing a driver", () => {
  it("is possible before collection once paid, and again on arrival in another city", () => {
    expect(canAssignDriver({ ...task("PENDING"), ready: false })).toBe(false);
    expect(canAssignDriver({ ...task("PENDING"), ready: true })).toBe(true);
    expect(canAssignDriver({ ...task("IN_TRANSIT"), ready: true })).toBe(false);
    expect(canAssignDriver({ ...task("ARRIVED"), ready: true })).toBe(true);
    expect(canAssignDriver({ ...task("ARRIVED", { handedOver: true }), ready: true })).toBe(false);
  });

  it("looks where the parcel is", () => {
    const drivers = { driverId: "first", nextDriverId: null };
    expect(driverCity(task("PENDING"))).toBe("NAIROBI");
    expect(driverCity(task("ARRIVED"))).toBe("MOMBASA");
    expect(chosenDriverId({ status: "PENDING", ...drivers })).toBe("first");
    expect(chosenDriverId({ status: "ARRIVED", ...drivers })).toBeNull();
  });
});

describe("nextStatuses", () => {
  it("offers arrival only to parcels that change drivers", () => {
    expect(nextStatuses(task("IN_TRANSIT"))).toContain("ARRIVED");
    expect(nextStatuses(task("IN_TRANSIT", { pickupPointId: "p1" }))).not.toContain("ARRIVED");
  });
});

describe("waitingFor", () => {
  it("says who has to act", () => {
    const handover = { taking: false, name: "Atieno", phone: "254700000000" };
    expect(waitingFor({ status: "ARRIVED", city: "MOMBASA", handover })).toContain("Atieno");
    expect(waitingFor({ status: "ARRIVED", city: "MOMBASA", handover: null })).toContain("Mombasa");
    expect(waitingFor({ status: "OUT_FOR_DELIVERY", city: "MOMBASA", handover: null })).toContain("agent");
  });
});

describe("isOpenTask", () => {
  it("ends when the parcel is delivered or with the pickup agent", () => {
    expect(isOpenTask({ status: "FAILED" })).toBe(true);
    expect(isOpenTask({ status: "READY_FOR_PICKUP" })).toBe(false);
    expect(isOpenTask({ status: "DELIVERED" })).toBe(false);
  });
});
