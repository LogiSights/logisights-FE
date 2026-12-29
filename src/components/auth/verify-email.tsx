"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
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
      <p role="status" className="rounded-[16px] bg-accent px-4 py-3.5 font-bold">
        Your email address is confirmed.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Button size="xl" onClick={handleConfirm} disabled={state === "busy"}>
        {state === "busy" && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        Confirm my email
      </Button>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
