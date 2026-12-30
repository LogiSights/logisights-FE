"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PIN_LENGTH, pinFailure, type PinFailure } from "@/lib/delivery-pin";
import { cn } from "@/lib/utils";
import { PinStops } from "./pin-stops";
import { firstNameOf, STAFF_SCREEN, STAFF_SCREEN_BACKDROP, StaffHeader } from "./staff-screen";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "Delete"];

export interface PinScreenProps {
  trackingId: string;
  recipientName: string;
  recipientPhone: string;
  /** What the main button says once all digits are in. */
  action: string;
  /** The heading once the PIN is accepted. */
  doneTitle: string;
  /** Rejects with the API's error when the PIN is refused. */
  onSubmit: (pin: string) => Promise<unknown>;
  onClose: () => void;
  /** Added while the PIN is locked, for example to give money back. */
  lockedNote?: string;
  /** Where to go when the parcel cannot be handed over. Left out where that is not possible. */
  onProblem?: () => void;
}

/** Fills the screen while staff ask the recipient for the delivery PIN. Render it only while it is needed. */
export function PinScreen({
  trackingId,
  recipientName,
  recipientPhone,
  action,
  doneTitle,
  onSubmit,
  onClose,
  lockedNote,
  onProblem,
}: PinScreenProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [digits, setDigits] = useState("");
  const [status, setStatus] = useState<"typing" | "busy" | "done">("typing");
  const [failure, setFailure] = useState<PinFailure | null>(null);

  useEffect(() => {
    // On phones an older message would cover the main button.
    toast.dismiss();
  }, []);

  const firstName = firstNameOf(recipientName);
  const missing = PIN_LENGTH - digits.length;
  const isWrong = failure?.kind === "wrong";
  const isLocked = failure?.kind === "locked";

  function handleKey(key: string) {
    if (status !== "typing" || isLocked) return;
    if (/^\d$/.test(key)) {
      // The first digit after a wrong PIN starts a new one.
      setDigits((current) => (isWrong ? key : (current + key).slice(0, PIN_LENGTH)));
    } else if (key === "Clear") {
      setDigits("");
    } else if (key === "Delete" || key === "Backspace") {
      setDigits((current) => (isWrong ? "" : current.slice(0, -1)));
    } else {
      return;
    }
    setFailure(null);
  }

  async function handleSubmit() {
    if (missing > 0 || status !== "typing") return;
    setStatus("busy");
    try {
      await onSubmit(digits);
      setStatus("done");
    } catch (error) {
      const reason = pinFailure(error);
      setFailure(reason);
      if (reason.kind === "locked") setDigits("");
      setStatus("typing");
    }
  }

  let title = `Ask ${firstName} for the delivery PIN`;
  let message = "Hand over the parcel once the PIN is accepted.";
  if (failure?.kind === "wrong") {
    title = "That PIN is wrong";
    message = `${failure.triesLeft}. Ask ${firstName} to read it out again, one digit at a time.`;
  } else if (failure?.kind === "locked") {
    title = `Locked until ${format(failure.until, "HH:mm")}`;
    message = "Too many wrong PINs in a row. Nobody can enter a PIN for this parcel until then.";
  } else if (failure) {
    message = failure.message;
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && status !== "busy" && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className={STAFF_SCREEN_BACKDROP} />
        <Dialog.Popup
          ref={popupRef}
          // Not on the first button, or Enter would go back instead of sending the PIN.
          initialFocus={popupRef}
          className={STAFF_SCREEN}
          onKeyDown={(event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            // Enter on a focused button presses that button instead.
            if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) handleSubmit();
            else handleKey(event.key);
          }}
        >
          {status === "done" ? (
            <div className="flex flex-1 flex-col bg-primary px-5 pt-7 pb-8">
              <p className="font-bold">{trackingId}</p>
              <Dialog.Title className="mt-16 font-heading text-[42px] leading-[.95] font-extrabold tracking-tighter">
                {doneTitle}
              </Dialog.Title>
              <Dialog.Description role="status" className="mt-4 mb-10 text-[19px] leading-snug">
                The PIN matched. You can hand the parcel to {firstName}.
              </Dialog.Description>
              <PinStops digits={digits} tone="done" />
              <Button size="xl" className="mt-auto bg-navy text-white hover:bg-navy/90" onClick={onClose}>
                Back to your parcels
              </Button>
            </div>
          ) : (
            <>
              <StaffHeader
                recipientName={recipientName}
                recipientPhone={recipientPhone}
                title={title}
                message={message}
                onBack={onClose}
                className={isWrong ? "border-[#FF8A70]" : undefined}
              >
                <div className="mt-auto">
                  <p role="status" className="sr-only">
                    {digits.length} of {PIN_LENGTH} digits entered
                  </p>
                  <PinStops digits={digits} tone={isLocked ? "locked" : isWrong ? "wrong" : "typing"} />
                </div>
              </StaffHeader>

              <div className="flex flex-1 flex-col gap-3.5 px-5 pt-4.5 pb-3.5">
                {isLocked ? (
                  <>
                    <h3 className="pt-2 text-[20px] leading-tight font-extrabold tracking-tight">
                      Keep the parcel with you
                    </h3>
                    <p className="text-[15px] leading-relaxed text-muted-foreground">
                      Ask {firstName} to check the PIN in their messages, or to get it from the person who sent
                      the parcel.{lockedNote && ` ${lockedNote}`}
                    </p>
                    <Button size="xl" className="mt-auto" onClick={onClose}>
                      Back to your parcels
                    </Button>
                  </>
                ) : (
                  <>
                    <div role="group" aria-label="PIN keypad" className="grid flex-1 auto-rows-fr grid-cols-3 gap-2">
                      {KEYS.map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleKey(key)}
                          className={cn(
                            "min-h-13 rounded-[16px] font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring active:bg-border",
                            key.length === 1 ? "bg-muted font-heading text-[29px]" : "text-[15px]"
                          )}
                        >
                          {key}
                        </button>
                      ))}
                    </div>
                    <Button
                      size="xl"
                      disabled={!isWrong && (missing > 0 || status === "busy")}
                      // Losing focus here would stop the number keys from working.
                      focusableWhenDisabled
                      onClick={isWrong ? () => handleKey("Clear") : handleSubmit}
                      className="data-disabled:bg-border data-disabled:text-muted-foreground"
                    >
                      {status === "busy" && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
                      {isWrong
                        ? "Clear and try again"
                        : missing > 0
                          ? `${missing} ${missing === 1 ? "digit" : "digits"} to go`
                          : action}
                    </Button>
                  </>
                )}
                {onProblem && (
                  <button
                    type="button"
                    className="min-h-11 rounded-md font-semibold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                    onClick={onProblem}
                  >
                    I can&apos;t deliver this
                  </button>
                )}
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
