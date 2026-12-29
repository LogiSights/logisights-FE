import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown in place of content that is still loading or could not be loaded. */
export function LoadState({ error, onRetry }: { error?: string; onRetry: () => void }) {
  if (!error) {
    return (
      <div role="status" className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        Loading
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-border bg-card p-6 text-center text-sm text-muted-foreground"
    >
      {error}
      <Button size="sm" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
