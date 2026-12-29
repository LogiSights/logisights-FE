"use client";

import { useRef } from "react";
import { createTimeline, onScroll, stagger } from "animejs";
import { useAnimations } from "@/hooks/use-animations";

const STEPS = [
  { title: "Book and pay", text: "Say where it is going and approve the M-Pesa prompt on your phone." },
  { title: "We collect it", text: "A driver in your city comes for it, and you hear when they have it." },
  { title: "Follow it", text: "You and the person waiting see each step on the way." },
  { title: "Hand over with a PIN", text: "At the door or a pickup point, only the right PIN completes it." },
];

/** The line grows from stop to stop once the steps scroll into view. */
function walkTheLine(root: HTMLElement) {
  const isWide = window.matchMedia("(min-width: 1024px)").matches;
  createTimeline({ autoplay: onScroll({ target: root, enter: "80% top" }), defaults: { ease: "out(3)" } })
    .add("[data-stop]", { scale: [0, 1], duration: 450, delay: stagger(260) }, 0)
    .add("[data-line]", { [isWide ? "scaleX" : "scaleY"]: [0, 1], duration: 320, delay: stagger(260) }, 120)
    .add("[data-text]", { opacity: [0, 1], y: [14, 0], duration: 500, delay: stagger(260) }, 80);
}

export function Steps() {
  const root = useRef<HTMLElement>(null);
  useAnimations(root, walkTheLine);

  return (
    <section ref={root} className="mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-7 lg:py-20">
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">How it works</h2>
      <ol className="mt-8 grid lg:mt-10 lg:grid-cols-4">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className="relative flex gap-4 pb-8 last:pb-0 lg:flex-col lg:gap-5 lg:pr-8 lg:pb-0">
            {index < STEPS.length - 1 && (
              <span
                data-line=""
                aria-hidden="true"
                className="absolute top-4 -bottom-3 left-2.5 w-1.5 origin-top bg-primary lg:top-2.5 lg:right-0 lg:bottom-auto lg:left-3 lg:h-1.5 lg:w-full lg:origin-left"
              />
            )}
            <span
              data-stop=""
              aria-hidden="true"
              className="relative size-6.5 shrink-0 rounded-full border-6 border-secondary bg-primary"
            />
            <div data-text="" className="flex flex-col gap-1.5">
              <h3 className="text-lg leading-tight font-bold">{title}</h3>
              <p className="max-w-[34ch] leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
