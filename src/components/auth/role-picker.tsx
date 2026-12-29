import type { Role } from "@/types/models";

const OPTIONS: { value: Role; label: string }[] = [
  { value: "SENDER", label: "Send parcels" },
  { value: "DRIVER", label: "Drive" },
  { value: "PICKUP", label: "Run a pickup point" },
];

/** Takes the props of a radio input, so a form library can register it directly. */
export function RolePicker(props: Omit<React.ComponentProps<"input">, "type" | "value">) {
  return (
    <fieldset>
      <legend className="pb-2 font-bold">What will you use LogiSight for?</legend>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map(({ value, label }) => (
          <label
            key={value}
            className="flex min-h-12.5 flex-auto cursor-pointer items-center justify-center rounded-[14px] bg-muted px-4 font-bold transition-colors hover:bg-border has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-offset-2"
          >
            <input type="radio" value={value} className="sr-only" {...props} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
