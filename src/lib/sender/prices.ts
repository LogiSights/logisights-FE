import type { City, PriceList } from "@/types/models";

/** What a parcel costs, by the rules in PricingService.java, which has the final say. */
export function parcelPrice({ baseKes, perKgKes, routes }: PriceList, from: City, to: City, weightKg: number): number {
  const route = routes.find((r) => (r.from === from && r.to === to) || (r.from === to && r.to === from));
  // Whole cents first, so that floating point noise cannot add a shilling.
  const cents = Math.round((baseKes + weightKg * perKgKes + (route?.distanceKes ?? 0)) * 100);
  return Math.ceil(cents / 100);
}
