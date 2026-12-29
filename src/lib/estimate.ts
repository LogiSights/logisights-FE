import { format, isSameDay } from "date-fns";
import type { Parcel } from "@/types/models";

/** The arrival window in words, or null when there is none or it has passed. */
export function describeEstimate(
  { estimatedFrom, estimatedTo }: Pick<Parcel, "estimatedFrom" | "estimatedTo">,
  now = new Date()
): string | null {
  if (!estimatedFrom || !estimatedTo) return null;
  const [from, to] = [new Date(estimatedFrom), new Date(estimatedTo)];
  if (to < now) return null;
  return isSameDay(from, to)
    ? `${format(from, "EEEE d MMMM")}, between ${format(from, "HH:mm")} and ${format(to, "HH:mm")}`
    : `between ${format(from, "EEEE d MMMM, HH:mm")} and ${format(to, "EEEE d MMMM, HH:mm")}`;
}
