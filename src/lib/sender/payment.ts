import { api, ApiError } from "@/lib/api/client";
import type { Payment } from "@/types/models";

/** The API allows a new prompt after 90 seconds, so there is no point waiting longer. */
export const PAYMENT_WAIT_MS = 90_000;
const POLL_MS = 2_000;

function isTemporary(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500);
}

/**
 * Sends an M-Pesa prompt and waits for the customer to answer it. PENDING means no answer
 * came in time or the caller stopped waiting, and the payment may still go through.
 */
export async function payForParcel(
  parcelId: string,
  phone: string,
  signal?: AbortSignal
): Promise<Payment["status"]> {
  const { id } = await api<Payment>("/payments/mpesa/stk-push", "POST", { parcelId, phone });
  const deadline = Date.now() + PAYMENT_WAIT_MS;
  while (Date.now() < deadline && !signal?.aborted) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    if (signal?.aborted) break;
    try {
      const { status } = await api<Payment>(`/payments/mpesa/${id}`);
      if (status !== "PENDING") return status;
    } catch (error) {
      if (!isTemporary(error)) throw error;
    }
  }
  return "PENDING";
}
