import type { Role } from "@/types/models";

export const NAV_ITEMS: Record<Role, { label: string; href: string }[]> = {
  SENDER: [
    { label: "Your parcels", href: "/sender" },
    { label: "Book a parcel", href: "/sender/book" },
  ],
  DRIVER: [{ label: "Your stops", href: "/driver" }],
  PICKUP: [{ label: "Your point", href: "/pickup" }],
  ADMIN: [
    { label: "Today", href: "/admin" },
    { label: "Parcels", href: "/admin/parcels" },
    { label: "Cash", href: "/admin/cash" },
    { label: "Pickup points", href: "/admin/pickup-points" },
    { label: "Users", href: "/admin/users" },
  ],
};
