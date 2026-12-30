import { ksh } from "@/lib/money";
import { Notice } from "./notice";

/** Reminds a driver or pickup agent of cash they took from recipients. */
export function CashToHandIn({ amountKes }: { amountKes: number }) {
  if (amountKes === 0) return null;
  return <Notice>You have {ksh(amountKes)} in cash to hand in. An admin confirms it when they receive it.</Notice>;
}
