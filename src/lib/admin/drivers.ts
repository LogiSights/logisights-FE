import type { AdminDriver, City } from "@/types/models";

export const isNearby = ({ available, baseCity }: AdminDriver, city: City) => available && baseCity === city;

/** Drivers for a parcel from this city, best first: online there, then online elsewhere, then fewest parcels. */
export function rankDrivers(drivers: AdminDriver[], city: City): AdminDriver[] {
  return drivers.toSorted(
    (a, b) =>
      Number(isNearby(b, city)) - Number(isNearby(a, city)) ||
      Number(b.available) - Number(a.available) ||
      a.openParcels - b.openParcels
  );
}
