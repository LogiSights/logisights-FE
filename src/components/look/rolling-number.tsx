"use client";

import { useLayoutEffect, useRef } from "react";
import { animate } from "animejs";

/** A number that counts up or down to its new value. Screen readers only get the final one. */
export function RollingNumber({ value, startAt = value }: { value: number; startAt?: number }) {
  const shown = useRef<HTMLSpanElement>(null);
  const counter = useRef({ value: startAt });

  useLayoutEffect(() => {
    const show = (next: number) => {
      if (shown.current) shown.current.textContent = Math.round(next).toLocaleString();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      counter.current.value = value;
      return show(value);
    }
    show(counter.current.value);
    const roll = animate(counter.current, {
      value,
      duration: 700,
      ease: "out(4)",
      onUpdate: () => show(counter.current.value),
      onComplete: () => show(value),
    });
    return () => {
      roll.pause();
    };
  }, [value]);

  return (
    <>
      <span ref={shown} aria-hidden="true" className="tabular-nums" />
      <span className="sr-only">{value.toLocaleString()}</span>
    </>
  );
}
