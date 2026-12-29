import { describe, expect, it } from "vitest";
import { isMoving, parcelHeadline, parcelRoute, trackingProgress } from "./tracking";
import type { ParcelHistoryEntry, ParcelStatus } from "@/types/models";

const home = (status: ParcelStatus) => ({ status, pickupPointId: null });
const pickup = (status: ParcelStatus) => ({ status, pickupPointId: "p1" });
const entry = (status: ParcelStatus): ParcelHistoryEntry => ({ status, note: null, createdAt: "" });

describe("trackingProgress", () => {
  it.each([
    ["PENDING", 0],
    ["COLLECTED", 1],
    ["IN_TRANSIT", 2],
    ["ARRIVED", 2],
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

describe("parcelHeadline", () => {
  it("says where the parcel is in words", () => {
    expect(parcelHeadline({ ...home("IN_TRANSIT"), city: "KISUMU" })).toBe("Your parcel is on its way to Kisumu");
    expect(parcelHeadline({ ...home("ARRIVED"), city: "KISUMU" })).toBe("Your parcel has arrived in Kisumu");
    expect(parcelHeadline({ ...home("OUT_FOR_DELIVERY"), city: "KISUMU" })).toBe("Your parcel is out for delivery");
    expect(parcelHeadline({ ...pickup("OUT_FOR_DELIVERY"), city: "KISUMU" })).toMatch(/pickup point/);
  });
});

describe("parcelRoute", () => {
  const cities = { originCity: "NAIROBI", city: "MOMBASA" } as const;

  it("marks a city only while the parcel is in it", () => {
    expect(parcelRoute({ status: "PENDING", ...cities })).toMatchObject({ marker: "NAIROBI", isLineActive: false });
    expect(parcelRoute({ status: "COLLECTED", ...cities })).toMatchObject({ marker: "NAIROBI", isLineActive: true });
    expect(parcelRoute({ status: "IN_TRANSIT", ...cities }).marker).toBeUndefined();
    expect(parcelRoute({ status: "FAILED", ...cities }).marker).toBeUndefined();
    expect(parcelRoute({ status: "ARRIVED", ...cities }).marker).toBe("MOMBASA");
    expect(parcelRoute({ status: "OUT_FOR_DELIVERY", ...cities }).marker).toBe("MOMBASA");
  });
});
