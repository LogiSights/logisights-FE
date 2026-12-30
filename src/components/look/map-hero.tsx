"use client";

import { useRef, type ReactNode } from "react";
import { animate, stagger } from "animejs";
import { useAnimations } from "@/hooks/use-animations";
import { WHOLE_NETWORK, type ParcelRoute } from "@/lib/sender/tracking";
import { cn } from "@/lib/utils";
import { DrawnRouteMap } from "./drawn-route-map";
import { MapCredit } from "./route-map";

function raiseCards() {
  animate("[data-hero-card]", { y: [24, 0], opacity: [0, 1], duration: 600, delay: stagger(110), ease: "out(3)" });
}

/** The top of a dashboard: the route on a satellite photo from edge to edge, with cards on top of it. */
export function MapHero({ route, children }: { route: ParcelRoute; children: ReactNode }) {
  // The photo is too coarse to fill the window with one city, so mark that city on the whole network.
  const shown =
    route.from === route.to ? { ...WHOLE_NETWORK, isLineActive: false, marker: route.from } : route;
  const line = `${shown.from}-${shown.to}-${shown.isLineActive}`;
  const root = useRef<HTMLElement>(null);
  useAnimations(root, raiseCards);

  return (
    <section ref={root} className="relative isolate -mx-4 -mt-6 overflow-hidden bg-navy sm:-mx-7">
      <DrawnRouteMap
        key={`${line}-phone`}
        {...shown}
        isWide
        size={{ width: 390, height: 230 }}
        padding={{ top: 370, right: 120, bottom: 230, left: 120 }}
        className="absolute inset-x-0 top-0 h-62 lg:hidden"
      />
      <DrawnRouteMap
        key={line}
        {...shown}
        isWide
        size={{ width: 1000, height: 540 }}
        align="xMaxYMid"
        padding={{ top: 130, right: 330, bottom: 120, left: 120 }}
        className="absolute inset-0 hidden lg:block"
      />
      <div className="relative flex min-h-80 flex-col gap-4 px-3 pt-54 pb-4 lg:min-h-[540px] lg:flex-row lg:items-start lg:gap-5 lg:p-7">
        {children}
      </div>
      <MapCredit className="absolute top-2 right-2.5 lg:top-auto lg:right-3 lg:bottom-3" />
    </section>
  );
}

export function HeroCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-hero-card=""
      className={cn(
        "relative flex w-full flex-col gap-4 rounded-[var(--radius-card)] bg-card p-5 text-card-foreground shadow-xl lg:w-[430px] lg:shrink-0 lg:p-6",
        className
      )}
      {...props}
    />
  );
}

export function HeroTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      className={cn("text-[25px] leading-[1.04] font-extrabold tracking-tight text-balance", className)}
      {...props}
    />
  );
}
