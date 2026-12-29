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

export type ParcelStatus = "PENDING" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

export interface Parcel {
  id: string;
  trackingId?: string;
  senderId: string;
  recipientName: string;
  recipientPhone: string;
  destination: string;
  city: string;
  weight: number;
  status: ParcelStatus;
  dateCreated: string;
  dateUpdated?: string;
}

export interface Stat {
  label: string;
  value: number;
  change?: number;
  icon?: string;
}
