import type { Parcel } from "@/types/models";
import { needsTakeover } from "./parcel-status";

export const ksh = (amount: number) => `Ksh ${amount.toLocaleString("en-KE")}`;

/** Where the money for a parcel stands, in a few words. */
export function paymentLabel({ ready, toCollectKes }: Pick<Parcel, "ready" | "toCollectKes">): string {
  if (!ready) return "Not paid";
  return toCollectKes > 0 ? `${ksh(toCollectKes)} due on delivery` : "Paid";
}

/** Whether this is the driver the recipient pays, and not one who only brings it to another town or a pickup point. */
export function collectsPayment(
  parcel: Parameters<typeof needsTakeover>[0] & Pick<Parcel, "toCollectKes">,
  isTakingOver = false
): boolean {
  return parcel.toCollectKes > 0 && !parcel.pickupPointId && (isTakingOver || !needsTakeover(parcel));
}
