"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";

/** Waits for a click, because the link works once and mail scanners open links on their own. */
export function VerifyEmail({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setState("busy");
    setError(null);
    try {
      await api("/auth/verify-email", "POST", { token });
      setState("done");
    } catch (cause) {
      setError(errorMessage(cause));
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="flex items-center justify-center gap-2 text-sm">
        <CheckCircle2 size={18} className="text-success" aria-hidden="true" />
        Your email address is confirmed.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Button onClick={handleConfirm} disabled={state === "busy"} className="h-9">
        {state === "busy" && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
        Confirm my email
      </Button>
      {error && (
        <p role="alert" className="text-center text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
