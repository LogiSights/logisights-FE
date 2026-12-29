import type { City, Parcel, ParcelStatus, ParcelType, Role } from "@/types/models";

export const CITY_LABELS: Record<City, string> = {
  NAIROBI: "Nairobi",
  MOMBASA: "Mombasa",
  KISUMU: "Kisumu",
  NAKURU: "Nakuru",
  ELDORET: "Eldoret",
  THIKA: "Thika",
  NAIVASHA: "Naivasha",
  MACHAKOS: "Machakos",
  MALINDI: "Malindi",
};

export const CITIES = Object.keys(CITY_LABELS) as City[];

export const STATUS_LABELS: Record<ParcelStatus, string> = {
  PENDING: "Pending",
  COLLECTED: "Collected",
  IN_TRANSIT: "In transit",
  ARRIVED: "Arrived",
  OUT_FOR_DELIVERY: "Out for delivery",
  READY_FOR_PICKUP: "Ready for pickup",
  DELIVERED: "Delivered",
  FAILED: "Failed",
};

export const PARCEL_TYPE_LABELS: Record<ParcelType, string> = {
  STANDARD: "Standard",
  EXPRESS: "Express",
  FRAGILE: "Fragile",
};

export const ROLE_LABELS: Record<Role, string> = {
  SENDER: "Sender",
  DRIVER: "Driver",
  PICKUP: "Pickup agent",
  ADMIN: "Admin",
};

/** The delivery address with its city, unless the address already ends with it. */
export function destinationOf({ destinationAddress, city }: Pick<Parcel, "destinationAddress" | "city">) {
  const name = CITY_LABELS[city];
  return destinationAddress.toLowerCase().endsWith(name.toLowerCase())
    ? destinationAddress
    : `${destinationAddress}, ${name}`;
}
