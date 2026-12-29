"use client";

import { useCallback, useRef, useState } from "react";
import { animate, onScroll } from "animejs";
import { PinStops } from "@/components/look/pin-stops";
import { useAnimations } from "@/hooks/use-animations";

const EXAMPLE = "407163";

/** Explains the delivery PIN with the same row of stops drivers fill in at the door. */
export function PinSection() {
  const root = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState(EXAMPLE.length);

  const typePin = useCallback((section: HTMLElement) => {
    const keys = { pressed: 0 };
    animate(keys, {
      pressed: EXAMPLE.length,
      duration: 2200,
      ease: "linear",
      onUpdate: () => setTyped(Math.round(keys.pressed)),
      autoplay: onScroll({ target: section, enter: "75% top" }),
    });
  }, []);
  useAnimations(root, typePin);

  return (
    <section ref={root} className="bg-navy text-white">
      <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-14 sm:px-7 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-20">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">No PIN, no parcel</h2>
          <p className="max-w-[48ch] leading-relaxed text-pretty text-white/85">
            Every parcel has its own six-digit PIN. You see it, and we email it to the person waiting if you give us
            their address. The driver has to ask for it at the door.
          </p>
        </div>
        <div className="mx-auto w-full max-w-[440px]">
          <PinStops digits={EXAMPLE.slice(0, typed)} tone="typing" />
        </div>
      </div>
    </section>
  );
}
