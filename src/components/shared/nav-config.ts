import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Truck, Package, PackageSearch, ClipboardList, Store, Users } from "lucide-react";
import type { Role } from "@/types/models";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  SENDER: [
    { label: "Dashboard", href: "/sender", icon: LayoutDashboard },
    { label: "Book a parcel", href: "/sender/book", icon: PackageSearch },
  ],
  DRIVER: [{ label: "Dashboard", href: "/driver", icon: Truck }],
  PICKUP: [{ label: "Dashboard", href: "/pickup", icon: ClipboardList }],
  ADMIN: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Parcels", href: "/admin/parcels", icon: Package },
    { label: "Pickup points", href: "/admin/pickup-points", icon: Store },
    { label: "Users", href: "/admin/users", icon: Users },
  ],
};
