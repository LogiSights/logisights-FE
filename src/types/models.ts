export type Role = "SENDER" | "DRIVER" | "PICKUP" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  /** Pending means a new driver or pickup agent an admin has not approved yet. */
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
  /** Where a driver collects parcels. Null for everyone else. */
  baseCity: City | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export type City =
  | "NAIROBI"
  | "MOMBASA"
  | "KISUMU"
  | "NAKURU"
  | "ELDORET"
  | "THIKA"
  | "NAIVASHA"
  | "MACHAKOS"
  | "MALINDI";

/** Each pair of towns is listed once and costs the same both ways. */
export interface PriceList {
  baseKes: number;
  perKgKes: number;
  routes: { from: City; to: City; km: number; distanceKes: number }[];
}

export type ParcelStatus =
  | "PENDING"
  | "COLLECTED"
  | "IN_TRANSIT"
  | "ARRIVED"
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
  /** Whether the delivery fee was paid. */
  paid: boolean;
  /** Whether a driver may collect it: once the sender paid, or at once when the recipient pays. */
  ready: boolean;
  feePayer: "SENDER" | "RECIPIENT";
  /** What the recipient pays for the goods, which we pass on to the sender. */
  goodsAmountKes: number;
  /** What the recipient still has to pay on delivery. */
  toCollectKes: number;
  driverId: string | null;
  /** Who should take it over in the destination city, until they confirm they have it. */
  nextDriverId: string | null;
  handedOver: boolean;
  /** When it should arrive. Null when there is not enough data for its route. */
  estimatedFrom: string | null;
  estimatedTo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DriverTask extends Parcel {
  /** The other driver, while a parcel waits to change hands. `taking` means this driver receives it. */
  handover: { taking: boolean; name: string; phone: string } | null;
}

/** What anyone with the tracking ID may see. */
export interface PublicTracking {
  trackingId: string;
  status: ParcelStatus;
  originCity: City;
  city: City;
  toPickupPoint: boolean;
  estimatedFrom: string | null;
  estimatedTo: string | null;
  updates: { status: ParcelStatus; at: string }[];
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

export interface DriverSummary {
  driverId: string;
  available: boolean;
  totalEarningsKes: number;
  completedDeliveries: number;
  deliveredToday: number;
  cashHeldKes: number;
}

export interface PickupInventoryItem {
  id: string;
  pickupPointId: string;
  trackingId: string;
  recipientName: string;
  recipientPhone: string;
  dateArrived: string;
  daysWaiting: number;
  toCollectKes: number;
}

export interface PickupSummary {
  awaitingPickup: number;
  checkedInToday: number;
  checkedOutToday: number;
  cashHeldKes: number;
}

export interface PickupActivity {
  id: string;
  trackingId: string;
  action: "CHECK_IN" | "CHECK_OUT";
  staffName: string;
  createdAt: string;
}

export interface AdminParcel {
  parcel: Parcel;
  senderName: string | null;
  driverName: string | null;
  nextDriverName: string | null;
  autoAssigned: boolean;
}

export interface Dispatch {
  autoAssign: boolean;
  maxOpenParcels: number;
  waitingParcels: number;
}

export interface AdminParcelPage {
  items: AdminParcel[];
  total: number;
  page: number;
  size: number;
}

export interface FlaggedParcel {
  parcel: Parcel;
  senderName: string | null;
  reasons: string[];
  flaggedAt: string;
}

export interface AdminDriver {
  id: string;
  name: string;
  phone: string | null;
  baseCity: City | null;
  available: boolean;
  openParcels: number;
  cashHeldKes: number;
}

/** What we owe a sender for goods. The waiting part is still with the driver or agent who collected it. */
export interface Owed {
  readyKes: number;
  waitingKes: number;
  paidOutKes: number;
}

export interface CashHolder {
  userId: string;
  name: string;
  phone: string | null;
  role: Role;
  heldKes: number;
  parcels: number;
}

export interface CashPayout {
  senderId: string;
  name: string;
  phone: string | null;
  readyKes: number;
  waitingKes: number;
}

export interface CashOverview {
  holders: CashHolder[];
  payouts: CashPayout[];
}

export interface AdminPickupPoint extends PickupPoint {
  staffUserId: string | null;
  staffName: string | null;
}

export interface AdminSummary {
  totalUsers: number;
  activeDrivers: number;
  parcelsToday: number;
  revenueToday: number;
}

export interface TrendPoint {
  day: string;
  deliveries: number;
}

export interface StatusCount {
  status: ParcelStatus;
  count: number;
}

export interface CityVolume {
  city: City;
  volume: number;
}

export interface ServiceHealth {
  name: string;
  status: "OPERATIONAL" | "DEGRADED" | "DOWN" | "NOT_CONFIGURED";
  detail: string;
}

export interface Notification {
  id: string;
  /** ACTION means the person has something to do. */
  type: "ACTION" | "UPDATE" | "PAYMENT";
  title: string;
  body: string | null;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface Inbox {
  unread: number;
  items: Notification[];
}
