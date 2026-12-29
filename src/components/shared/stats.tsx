import { RollingNumber } from "@/components/look/rolling-number";

/** Key figures side by side, in one strip. */
export function Stats({ items }: { items: { label: string; value: number }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-[var(--radius-card)] bg-card px-5 py-5 sm:px-6 lg:grid-cols-4">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-heading text-[26px] leading-tight font-extrabold tracking-tight tabular-nums">
            <RollingNumber value={value} startAt={0} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
