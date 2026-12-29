import { describe, expect, it } from "vitest";
import { parcelPrice } from "./prices";
import type { PriceList } from "@/types/models";

const prices: PriceList = {
  baseKes: 200,
  perKgKes: 50,
  routes: [{ from: "NAIROBI", to: "MOMBASA", km: 482, distanceKes: 241 }],
};

describe("parcelPrice", () => {
  it("adds the distance between towns, the same both ways", () => {
    expect(parcelPrice(prices, "NAIROBI", "MOMBASA", 2)).toBe(541);
    expect(parcelPrice(prices, "MOMBASA", "NAIROBI", 2)).toBe(541);
  });

  it("charges only the weight within a town, rounded up like the API", () => {
    expect(parcelPrice(prices, "THIKA", "THIKA", 3)).toBe(350);
    expect(parcelPrice(prices, "THIKA", "THIKA", 2.25)).toBe(313);
  });

  it("does not add a shilling for floating point noise", () => {
    expect(parcelPrice(prices, "THIKA", "THIKA", 1.1)).toBe(255);
  });
});
