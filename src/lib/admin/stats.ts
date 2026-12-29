import { format, subDays } from "date-fns";
import type { ParcelStatus, StatusCount, TrendPoint } from "@/types/models";

/** The last days up to today, with a zero for each day the API left out because nothing was delivered. */
export function fillTrend(points: TrendPoint[], days: number, today = new Date()): TrendPoint[] {
  const byDay = new Map(points.map((point) => [point.day, point.deliveries]));
  return Array.from({ length: days }, (_, index) => {
    const day = format(subDays(today, days - 1 - index), "yyyy-MM-dd");
    return { day, deliveries: byDay.get(day) ?? 0 };
  });
}

const GROUPS: { label: string; color: string; statuses: ParcelStatus[] }[] = [
  { label: "Pending", color: "var(--muted-foreground)", statuses: ["PENDING"] },
  {
    label: "On the way",
    color: "var(--info)",
    statuses: ["COLLECTED", "IN_TRANSIT", "ARRIVED", "OUT_FOR_DELIVERY"],
  },
  { label: "Ready for pickup", color: "var(--warning)", statuses: ["READY_FOR_PICKUP"] },
  { label: "Delivered", color: "var(--success)", statuses: ["DELIVERED"] },
  { label: "Failed", color: "var(--destructive)", statuses: ["FAILED"] },
];

/** Eight statuses are too many to read in one chart, so parcels a driver is moving count as one group. */
export function groupStatuses(counts: StatusCount[]) {
  return GROUPS.map(({ label, color, statuses }) => ({
    label,
    color,
    value: counts
      .filter(({ status }) => statuses.includes(status))
      .reduce((sum, { count }) => sum + count, 0),
  }));
}
