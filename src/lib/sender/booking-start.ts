import { CITY_LABELS } from "@/lib/labels";
import type { BookingValues } from "@/lib/sender/schemas";
import type { City } from "@/types/models";

/** What a visitor already chose on the home page. */
export type BookingStart = Pick<BookingValues, "originCity" | "city" | "weight">;

const isCity = (value: string | null): value is City => value !== null && Object.hasOwn(CITY_LABELS, value);

export function bookingPath({ originCity, city, weight }: BookingStart): string {
  return `/sender/book?${new URLSearchParams({ from: originCity, to: city, kg: String(weight) })}`;
}

/** Reads the choices back and leaves out anything that is missing or not valid. */
export function readBookingStart(params: Pick<URLSearchParams, "get">): Partial<BookingStart> {
  const [from, to] = [params.get("from"), params.get("to")];
  const weight = Number(params.get("kg"));
  return {
    ...(isCity(from) && { originCity: from }),
    ...(isCity(to) && { city: to }),
    ...(weight >= 0.1 && Number.isFinite(weight) && { weight }),
  };
}
