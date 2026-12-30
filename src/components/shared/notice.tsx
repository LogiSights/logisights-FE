/** A strip for something that needs attention, with an optional button or link to act on it. */
export function Notice({ action, children }: { action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-accent px-5 py-4 text-accent-foreground">
      <p className="text-[15px] font-semibold text-pretty">{children}</p>
      {action}
    </div>
  );
}
