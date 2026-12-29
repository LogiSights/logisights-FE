import { ApiError, errorMessage } from "@/lib/api/client";

export const PIN_LENGTH = 6;

export type PinFailure =
  | { kind: "wrong"; triesLeft: string }
  | { kind: "locked"; until: Date }
  | { kind: "other"; message: string };

/** Sorts out why a delivery was refused, from the API's status and message. */
export function pinFailure(error: unknown, now = new Date()): PinFailure {
  const message = errorMessage(error);
  if (error instanceof ApiError) {
    if (error.status === 429) {
      const minutes = Number(/(\d+) minute/.exec(message)?.[1] ?? 15);
      return { kind: "locked", until: new Date(now.getTime() + minutes * 60_000) };
    }
    const wrong = /^Wrong PIN\. (.+)$/.exec(message);
    if (wrong) return { kind: "wrong", triesLeft: wrong[1] };
  }
  return { kind: "other", message };
}
