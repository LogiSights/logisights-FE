"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./client";

interface Result<T> {
  path: string;
  data?: T;
  error?: string;
}

/**
 * Loads an API path and keeps it in state. Pass null to wait. With refreshMs it reloads
 * on that interval while the page is visible. A failed refresh keeps the last good data.
 */
export function useApi<T>(path: string | null, refreshMs?: number) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let current = true;
    const load = () =>
      api<T>(path).then(
        (data) => {
          if (current) setResult({ path, data });
        },
        (cause) => {
          if (!current) return;
          setResult((previous) => ({
            path,
            data: previous?.path === path ? previous.data : undefined,
            error: errorMessage(cause),
          }));
        }
      );
    load();
    const timer = refreshMs
      ? setInterval(() => {
          if (!document.hidden) load();
        }, refreshMs)
      : undefined;
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [path, version, refreshMs]);

  const reload = useCallback(() => setVersion((count) => count + 1), []);
  const latest = result?.path === path ? result : null;
  return {
    data: latest?.data,
    error: latest?.error,
    isLoading: path !== null && latest === null,
    reload,
  };
}
