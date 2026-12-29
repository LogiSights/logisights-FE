"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api/client";

/** Runs one change at a time, reports the outcome in a toast and returns whether it worked. */
export function useAction() {
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(async (change: () => Promise<unknown>, success: string) => {
    setIsBusy(true);
    try {
      await change();
      toast.success(success);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setIsBusy(false);
    }
  }, []);

  return { run, isBusy };
}
