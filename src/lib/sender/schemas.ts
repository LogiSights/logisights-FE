import { z } from "zod";
import { toKenyanPhone } from "@/lib/phone";

/** Outer measurements sent with the booking, in centimetres. */
export const PARCEL_SIZES = {
  SMALL: { label: "Small, up to 30 x 20 x 15 cm", dimensions: [30, 20, 15] },
  MEDIUM: { label: "Medium, up to 45 x 35 x 30 cm", dimensions: [45, 35, 30] },
  LARGE: { label: "Large, up to 60 x 50 x 45 cm", dimensions: [60, 50, 45] },
} as const;

const cities = z.enum(["NAIROBI", "MOMBASA", "KISUMU"]);

export const bookingSchema = z
  .object({
    originCity: cities,
    weight: z.number({ error: "Enter the weight" }).min(0.1, "Enter a weight greater than 0"),
    size: z.enum(["SMALL", "MEDIUM", "LARGE"]),
    type: z.enum(["STANDARD", "EXPRESS", "FRAGILE"]),
    recipientName: z.string().trim().min(1, "Recipient name is required"),
    recipientPhone: z
      .string()
      .refine((value) => toKenyanPhone(value) !== null, "Enter a Kenyan mobile number, like 0712 345 678"),
    recipientEmail: z.union([z.literal(""), z.email("Enter a valid email address")]),
    city: cities,
    /** Empty for delivery to an address. */
    pickupPointId: z.string(),
    address: z.string().trim(),
  })
  .refine((data) => data.pickupPointId !== "" || data.address !== "", {
    message: "Address is required",
    path: ["address"],
  });

export type BookingValues = z.infer<typeof bookingSchema>;

export const BASE_COST_KSH = 200;
export const COST_PER_KG_KSH = 50;

/** A preview of the API's price, which is rounded up to a whole shilling. */
export function estimateCost(weight: number): number {
  const cents = Math.round((BASE_COST_KSH + weight * COST_PER_KG_KSH) * 100);
  return Math.ceil(cents / 100);
}

/** The body of POST /parcels. A parcel for a pickup point carries that point's address. */
export function toBookingRequest(values: BookingValues, pickupPointAddress?: string) {
  const [lengthCm, widthCm, heightCm] = PARCEL_SIZES[values.size].dimensions;
  return {
    recipientName: values.recipientName,
    recipientPhone: toKenyanPhone(values.recipientPhone),
    recipientEmail: values.recipientEmail || null,
    destinationAddress: pickupPointAddress ?? values.address,
    originCity: values.originCity,
    city: values.city,
    weightKg: values.weight,
    lengthCm,
    widthCm,
    heightCm,
    parcelType: values.type,
    pickupPointId: values.pickupPointId || null,
  };
}
