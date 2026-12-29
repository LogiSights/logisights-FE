import { describe, expect, it } from "vitest";
import { driverNextStep, isOpenTask, NEXT_STATUSES } from "./parcel-status";
import type { ParcelStatus } from "@/types/models";

const task = (status: ParcelStatus, change = {}) => ({
  status,
  originCity: "NAIROBI" as const,
  city: "MOMBASA" as const,
  pickupPointId: null,
  ...change,
});

describe("driverNextStep", () => {
  it("leads a home delivery to the door", () => {
    const steps: (ParcelStatus | undefined)[] = [];
    let status: ParcelStatus | undefined = "PENDING";
    while (status) {
      status = driverNextStep(task(status))?.status;
      steps.push(status);
    }
    expect(steps).toEqual(["COLLECTED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", undefined]);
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

describe("isOpenTask", () => {
  it("ends when the parcel is delivered or with the pickup agent", () => {
    expect(isOpenTask({ status: "FAILED" })).toBe(true);
    expect(isOpenTask({ status: "READY_FOR_PICKUP" })).toBe(false);
    expect(isOpenTask({ status: "DELIVERED" })).toBe(false);
  });
});
