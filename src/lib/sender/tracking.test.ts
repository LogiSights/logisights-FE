import { describe, expect, it } from "vitest";
import { isMoving, trackingProgress } from "./tracking";
import type { ParcelHistoryEntry, ParcelStatus } from "@/types/models";

const home = (status: ParcelStatus) => ({ status, pickupPointId: null });
const pickup = (status: ParcelStatus) => ({ status, pickupPointId: "p1" });
const entry = (status: ParcelStatus): ParcelHistoryEntry => ({ status, note: null, createdAt: "" });

describe("trackingProgress", () => {
  it.each([
    ["PENDING", 0],
    ["COLLECTED", 1],
    ["IN_TRANSIT", 2],
    ["OUT_FOR_DELIVERY", 3],
    ["DELIVERED", 4],
  ] as const)("puts a home delivery that is %s at step %i", (status, index) => {
    expect(trackingProgress(home(status)).currentIndex).toBe(index);
  });

  it("shows the pickup point step only for pickup point parcels", () => {
    expect(trackingProgress(home("PENDING")).steps[3]).toBe("Out for delivery");
    expect(trackingProgress(pickup("PENDING")).steps[3]).toBe("Ready for pickup");
    expect(trackingProgress(pickup("OUT_FOR_DELIVERY")).currentIndex).toBe(2);
    expect(trackingProgress(pickup("READY_FOR_PICKUP")).currentIndex).toBe(3);
  });

  it("reads the public view of a parcel too", () => {
    const parcel = { status: "READY_FOR_PICKUP", toPickupPoint: true } as const;
    expect(trackingProgress(parcel)).toMatchObject({ currentIndex: 3 });
    expect(trackingProgress({ ...parcel, status: "OUT_FOR_DELIVERY", toPickupPoint: false }).currentIndex).toBe(3);
  });

  it("keeps a failed parcel at its last good step", () => {
    const history = [entry("PENDING"), entry("COLLECTED"), entry("OUT_FOR_DELIVERY"), entry("FAILED")];
    expect(trackingProgress(home("FAILED"), history)).toMatchObject({ currentIndex: 3, failed: true });
    expect(trackingProgress(home("FAILED"))).toMatchObject({ currentIndex: 0, failed: true });
  });
});

describe("isMoving", () => {
  it("is true between collection and the end", () => {
    expect(isMoving(home("COLLECTED"))).toBe(true);
    expect(isMoving(home("READY_FOR_PICKUP"))).toBe(true);
    expect(isMoving(home("PENDING"))).toBe(false);
    expect(isMoving(home("DELIVERED"))).toBe(false);
    expect(isMoving(home("FAILED"))).toBe(false);
  });
});
