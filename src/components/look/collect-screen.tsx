"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api/client";
import { ksh } from "@/lib/money";
import { toKenyanPhone } from "@/lib/phone";
import { collectPayment } from "@/lib/sender/payment";
import { firstNameOf, STAFF_SCREEN, STAFF_SCREEN_BACKDROP, StaffHeader } from "./staff-screen";

/** Fills the screen while staff take what the recipient owes, before asking for the PIN. */
export function CollectScreen({
  trackingId,
  recipientName,
  recipientPhone,
  amountKes,
  onCash,
  onPaid,
  onClose,
  onProblem,
}: {
  trackingId: string;
  recipientName: string;
  recipientPhone: string;
  amountKes: number;
  /** The cash is in hand. It is recorded together with the PIN. */
  onCash: () => void;
  /** M-Pesa confirmed the payment. */
  onPaid: () => void;
  onClose: () => void;
  onProblem?: () => void;
}) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(recipientPhone);
  const [isWaiting, setIsWaiting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const waiting = useRef<AbortController | null>(null);
  const firstName = firstNameOf(recipientName);

  useEffect(() => {
    toast.dismiss();
    return () => waiting.current?.abort();
  }, []);

  async function handleAsk(event: React.FormEvent) {
    event.preventDefault();
    const payer = toKenyanPhone(phone);
    if (!payer) {
      setProblem("Enter a Kenyan mobile number, like 0712 345 678");
      return;
    }
    const controller = new AbortController();
    waiting.current = controller;
    setIsWaiting(true);
    setProblem(null);
    try {
      const status = await collectPayment(trackingId, payer, controller.signal);
      if (controller.signal.aborted) return;
      if (status === "SUCCESS") onPaid();
      else if (status === "FAILED") setProblem("The payment did not go through. Try again, or take cash.");
      else {
        setProblem(
          `We have not heard back from M-Pesa. If ${firstName} entered their M-Pesa PIN, go back and open this parcel again before you take cash.`
        );
      }
    } catch (error) {
      if (!controller.signal.aborted) setProblem(errorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsWaiting(false);
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className={STAFF_SCREEN_BACKDROP} />
        <Dialog.Popup ref={popupRef} initialFocus={popupRef} className={STAFF_SCREEN}>
          <StaffHeader
            recipientName={recipientName}
            recipientPhone={recipientPhone}
            title={`Collect ${ksh(amountKes)} from ${firstName}`}
            message={
              isWaiting
                ? `We sent a prompt to the phone. ${firstName} enters their M-Pesa PIN to pay.`
                : "Take the money first, then ask for the delivery PIN."
            }
            onBack={onClose}
          />
          <div className="flex flex-1 flex-col gap-4 px-5 pt-5 pb-3.5">
            <Button size="xl" disabled={isWaiting} onClick={onCash}>
              I have the cash
            </Button>
            <form onSubmit={handleAsk} className="flex flex-col gap-2 border-t-2 border-muted pt-4">
              <Label htmlFor="payerPhone">Or send an M-Pesa prompt to</Label>
              <Input
                id="payerPhone"
                type="tel"
                value={phone}
                disabled={isWaiting}
                onChange={(event) => setPhone(event.target.value)}
              />
              {problem && (
                <p role="alert" className="text-sm text-destructive">
                  {problem}
                </p>
              )}
              <Button type="submit" size="xl" variant="secondary" disabled={isWaiting}>
                {isWaiting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
                {isWaiting ? "Waiting for M-Pesa" : "Send prompt"}
              </Button>
            </form>
            {onProblem && (
              <button
                type="button"
                className="mt-auto min-h-11 rounded-md font-semibold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                onClick={onProblem}
              >
                I can&apos;t deliver this
              </button>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
