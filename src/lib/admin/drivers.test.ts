import { describe, expect, it } from "vitest";
import { rankDrivers } from "./drivers";
import type { AdminDriver, City } from "@/types/models";

const driver = (id: string, baseCity: City | null, available: boolean, openParcels = 0): AdminDriver => ({
  id,
  name: id,
  phone: null,
  baseCity,
  available,
  openParcels,
  cashHeldKes: 0,
});

describe("rankDrivers", () => {
  it("puts online drivers in the city first, then online ones, then those with fewer parcels", () => {
    const drivers = [
      driver("offline here", "NAIROBI", false),
      driver("no city", null, true),
      driver("busy here", "NAIROBI", true, 4),
      driver("free here", "NAIROBI", true, 1),
    ];
    expect(rankDrivers(drivers, "NAIROBI").map(({ id }) => id)).toEqual([
      "free here",
      "busy here",
      "no city",
      "offline here",
    ]);
  });
});
