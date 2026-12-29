"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** A select over a fixed map of values to labels. */
export function OptionsSelect<T extends string>({
  options,
  value,
  onChange,
  id,
  label,
  placeholder,
  className,
}: {
  options: Partial<Record<T, string>>;
  value: T | null;
  onChange: (value: T) => void;
  id?: string;
  /** Read out by screen readers when there is no visible label. */
  label?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Select
      items={options as Record<string, string>}
      value={value}
      onValueChange={(next) => next !== null && onChange(next as T)}
    >
      <SelectTrigger id={id} aria-label={label} className={className ?? "w-full"}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(options).map(([option, text]) => (
          <SelectItem key={option} value={option}>
            {text as string}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
