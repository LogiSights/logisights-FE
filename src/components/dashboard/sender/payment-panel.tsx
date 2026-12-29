"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { toKenyanPhone } from "@/lib/phone";
import { payForParcel } from "@/lib/sender/payment";
import type { Parcel } from "@/types/models";

export function PaymentPanel({ parcel, onPaid }: { parcel: Parcel; onPaid: () => void }) {
  const { user } = useAuth();
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [isWaiting, setIsWaiting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const waiting = useRef<AbortController | null>(null);

  useEffect(() => () => waiting.current?.abort(), []);

  async function handlePay(event: React.FormEvent) {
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
      const status = await payForParcel(parcel.id, payer, controller.signal);
      if (controller.signal.aborted) return;
      if (status === "SUCCESS") {
        toast.success(`Payment received for ${parcel.trackingId}`);
        onPaid();
      } else if (status === "FAILED") {
        setProblem("The payment did not go through. You can try again.");
      } else {
        setProblem(
          "We have not heard back from M-Pesa. If you entered your PIN, check this page again before you retry."
        );
      }
    } catch (error) {
      if (!controller.signal.aborted) setProblem(errorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsWaiting(false);
    }
  }

  return (
    <form
      onSubmit={handlePay}
      className="flex flex-col gap-3 rounded-[var(--radius-element)] border border-border bg-muted/40 p-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-[15px] text-muted-foreground">To pay</span>
        <span className="font-heading text-lg font-semibold">Ksh {parcel.costKes.toLocaleString()}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="mpesaPhone">M-Pesa number</Label>
        <Input
          id="mpesaPhone"
          type="tel"
          autoComplete="tel"
          value={phone}
          disabled={isWaiting}
          onChange={(event) => setPhone(event.target.value)}
        />
      </div>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <Button type="submit" disabled={isWaiting} className="gap-1.5">
        {isWaiting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
        {isWaiting ? "Waiting for M-Pesa" : "Pay with M-Pesa"}
      </Button>
      {isWaiting && (
        <p role="status" className="text-center text-sm text-muted-foreground">
          Enter your M-Pesa PIN on your phone to finish.
        </p>
      )}
    </form>
  );
}
