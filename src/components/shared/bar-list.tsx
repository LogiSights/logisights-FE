"use client";

import { useRef } from "react";
import { animate, stagger } from "animejs";
import { useAnimations } from "@/hooks/use-animations";

function growBars() {
  animate("[data-bar]", { scaleX: [0, 1], duration: 800, delay: stagger(70), ease: "out(4)" });
}

/** Counts as labelled bars, longest at full width. The numbers are always written out. */
export function BarList({ items }: { items: { label: string; value: number; color?: string }[] }) {
  const highest = Math.max(1, ...items.map(({ value }) => value));
  const root = useRef<HTMLUListElement>(null);
  useAnimations(root, growBars);
  return (
    <ul ref={root} className="flex flex-col gap-3.5">
      {items.map(({ label, value, color = "var(--chart-1)" }) => (
        <li key={label} className="flex flex-col gap-1.5">
          <div className="flex justify-between gap-3">
            <span>{label}</span>
            <span className="font-bold tabular-nums">{value.toLocaleString()}</span>
          </div>
          <span aria-hidden="true" className="h-2.5 rounded-full bg-muted">
            <span
              data-bar=""
              className="block h-full origin-left rounded-full"
              style={{ width: `${(value / highest) * 100}%`, backgroundColor: color }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
