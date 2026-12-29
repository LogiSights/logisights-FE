import { describe, expect, it } from "vitest";
import { bookingPath, readBookingStart } from "./booking-start";

describe("booking start", () => {
  it("survives the trip through the address bar", () => {
    const start = { originCity: "KISUMU", city: "MOMBASA", weight: 7 } as const;
    const query = bookingPath(start).split("?")[1];
    expect(readBookingStart(new URLSearchParams(query))).toEqual(start);
  });

  it("ignores what is missing or not valid", () => {
    expect(readBookingStart(new URLSearchParams())).toEqual({});
    expect(readBookingStart(new URLSearchParams("from=PARIS&to=toString&kg=-2"))).toEqual({});
    expect(readBookingStart(new URLSearchParams("to=NAIROBI&kg=Infinity"))).toEqual({ city: "NAIROBI" });
  });
});
