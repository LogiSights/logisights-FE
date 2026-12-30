"use client";

import { useState } from "react";
import { CollectScreen } from "./collect-screen";
import { PinScreen, type PinScreenProps } from "./pin-screen";

/** Everything between standing in front of the recipient and handing over: first any money owed, then the PIN. */
export function HandoverScreens({
  toCollectKes,
  onSubmit,
  onPaid,
  ...screen
}: Omit<PinScreenProps, "onSubmit" | "lockedNote"> & {
  toCollectKes: number;
  onSubmit: (pin: string, cashReceived: boolean) => Promise<unknown>;
  /** The recipient paid by M-Pesa, which is saved even if the PIN never comes. */
  onPaid: () => void;
}) {
  const [paidWith, setPaidWith] = useState<"cash" | "mpesa" | null>(null);

  if (toCollectKes > 0 && !paidWith) {
    return (
      <CollectScreen
        trackingId={screen.trackingId}
        recipientName={screen.recipientName}
        recipientPhone={screen.recipientPhone}
        amountKes={toCollectKes}
        onCash={() => setPaidWith("cash")}
        onPaid={() => {
          setPaidWith("mpesa");
          onPaid();
        }}
        onClose={screen.onClose}
        onProblem={screen.onProblem}
      />
    );
  }
  return (
    <PinScreen
      {...screen}
      onSubmit={(pin) => onSubmit(pin, paidWith === "cash")}
      lockedNote={paidWith === "cash" ? "Give the cash back too. It is not recorded yet." : undefined}
    />
  );
}
