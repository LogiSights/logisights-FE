export type Role = "SENDER" | "DRIVER" | "PICKUP" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: "ACTIVE" | "SUSPENDED";
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export type City = "NAIROBI" | "MOMBASA" | "KISUMU";

export type ParcelStatus =
  | "PENDING"
  | "COLLECTED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "READY_FOR_PICKUP"
  | "DELIVERED"
  | "FAILED";

export type ParcelType = "STANDARD" | "EXPRESS" | "FRAGILE";

export interface Parcel {
  id: string;
  trackingId: string;
  senderId: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string | null;
  destinationAddress: string;
  originCity: City;
  city: City;
  weightKg: number;
  parcelType: ParcelType;
  pickupPointId: string | null;
  status: ParcelStatus;
  costKes: number;
  paid: boolean;
  driverId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ParcelHistoryEntry {
  status: ParcelStatus;
  note: string | null;
  createdAt: string;
}

export interface PickupPoint {
  id: string;
  name: string;
  address: string;
  city: City;
}

export interface Payment {
  id: string;
  parcelId: string;
  amountKes: number;
  status: "PENDING" | "SUCCESS" | "FAILED";
}

export interface Stat {
  label: string;
  value: number;
  change?: number;
  icon?: string;
}
