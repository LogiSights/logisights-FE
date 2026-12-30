import { describe, expect, it } from "vitest";
import { bookingSchema, toBookingRequest, type BookingValues } from "./schemas";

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
  feePayer: "SENDER",
  goodsAmount: "",
};
const accepts = (change: object) => bookingSchema.safeParse({ ...valid, ...change }).success;

describe("bookingSchema", () => {
  it("takes whole shillings for the goods, up to the limit", () => {
    expect(accepts({ goodsAmount: "1500" })).toBe(true);
    expect(accepts({ goodsAmount: "0" })).toBe(false);
    expect(accepts({ goodsAmount: "10.5" })).toBe(false);
    expect(accepts({ goodsAmount: "100001" })).toBe(false);
    expect(toBookingRequest(valid)).toMatchObject({ feePayer: "SENDER", goodsAmountKes: null });
    expect(toBookingRequest({ ...valid, goodsAmount: "1500" }).goodsAmountKes).toBe(1500);
  });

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
      feePayer: "SENDER",
      goodsAmountKes: null,
    });
  });

  it("uses the address of the pickup point", () => {
    expect(toBookingRequest({ ...valid, pickupPointId: "p1" }, "Nyali, Links Road")).toMatchObject({
      destinationAddress: "Nyali, Links Road",
      pickupPointId: "p1",
    });
  });
});
