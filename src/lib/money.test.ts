import { describe, expect, it } from "vitest";
import { collectsPayment, paymentLabel } from "./money";

describe("paymentLabel", () => {
  it("says what is still owed and by whom", () => {
    expect(paymentLabel({ ready: false, toCollectKes: 1500 })).toBe("Not paid");
    expect(paymentLabel({ ready: true, toCollectKes: 1500 })).toBe("Ksh 1,500 due on delivery");
    expect(paymentLabel({ ready: true, toCollectKes: 0 })).toBe("Paid");
  });
});

describe("collectsPayment", () => {
  const trip = {
    originCity: "NAIROBI",
    city: "MOMBASA",
    pickupPointId: null,
    handedOver: false,
    toCollectKes: 700,
  } as const;

  it("is only the driver who goes to the door", () => {
    expect(collectsPayment(trip)).toBe(false);
    expect(collectsPayment(trip, true)).toBe(true);
    expect(collectsPayment({ ...trip, handedOver: true })).toBe(true);
    expect(collectsPayment({ ...trip, city: "NAIROBI" })).toBe(true);
    expect(collectsPayment({ ...trip, city: "NAIROBI", pickupPointId: "p1" })).toBe(false);
    expect(collectsPayment({ ...trip, city: "NAIROBI", toCollectKes: 0 })).toBe(false);
  });
});
