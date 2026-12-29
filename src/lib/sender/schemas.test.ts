import { describe, expect, it } from "vitest";
import { bookingSchema, estimateCost, toBookingRequest, type BookingValues } from "./schemas";

const valid: BookingValues = {
  originCity: "NAIROBI",
  weight: 2,
  size: "MEDIUM",
  type: "STANDARD",
  recipientName: "Bob",
  recipientPhone: "0700 111 222",
  recipientEmail: "",
  city: "MOMBASA",
  pickupPointId: "",
  address: "Moi Avenue",
};
const accepts = (change: object) => bookingSchema.safeParse({ ...valid, ...change }).success;

describe("estimateCost", () => {
  it("charges the base cost plus the rate per kg, rounded up like the API", () => {
    expect(estimateCost(3)).toBe(350);
    expect(estimateCost(2.25)).toBe(313);
  });

  it("does not add a shilling for floating point noise", () => {
    expect(estimateCost(1.1)).toBe(255);
  });
});

describe("bookingSchema", () => {
  it("accepts a valid booking, with or without an email", () => {
    expect(accepts({})).toBe(true);
    expect(accepts({ recipientEmail: "bob@example.com" })).toBe(true);
  });

  it.each([
    { weight: 0 },
    { weight: NaN },
    { city: "KAMPALA" },
    { recipientName: " " },
    { recipientPhone: "12345678" },
    { recipientEmail: "bob" },
  ])("rejects %o", (change) => expect(accepts(change)).toBe(false));

  it("needs an address unless the parcel goes to a pickup point", () => {
    expect(accepts({ address: "" })).toBe(false);
    expect(accepts({ address: "", pickupPointId: "p1" })).toBe(true);
  });
});

describe("toBookingRequest", () => {
  it("normalizes the phone and leaves out what was not given", () => {
    expect(toBookingRequest(valid)).toEqual({
      recipientName: "Bob",
      recipientPhone: "254700111222",
      recipientEmail: null,
      destinationAddress: "Moi Avenue",
      originCity: "NAIROBI",
      city: "MOMBASA",
      weightKg: 2,
      lengthCm: 45,
      widthCm: 35,
      heightCm: 30,
      parcelType: "STANDARD",
      pickupPointId: null,
    });
  });

  it("uses the address of the pickup point", () => {
    expect(toBookingRequest({ ...valid, pickupPointId: "p1" }, "Nyali, Links Road")).toMatchObject({
      destinationAddress: "Nyali, Links Road",
      pickupPointId: "p1",
    });
  });
});
