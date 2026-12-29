/**
 * Large radio buttons. Takes the props of a radio input, so a form library can register it directly.
 * Without one, pass `selected` and `onChange`.
 */
export function ChoicePicker({
  legend,
  options,
  error,
  selected,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "value"> & {
  legend: string;
  options: Record<string, string>;
  error?: string;
  selected?: string;
}) {
  return (
    <fieldset>
      <legend className="pb-2 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([value, label]) => (
          <label
            key={value}
            className="flex min-h-12.5 flex-auto cursor-pointer items-center justify-center rounded-[14px] bg-muted px-4 font-bold transition-colors hover:bg-border has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-offset-2"
          >
            <input type="radio" value={value} className="sr-only" {...(selected && { checked: value === selected })} {...props} />
            {label}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="pt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
