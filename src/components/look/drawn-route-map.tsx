"use client";

import { useRef } from "react";
import { animate } from "animejs";
import { useAnimations } from "@/hooks/use-animations";
import { RouteMap } from "./route-map";

const DRAWING = { duration: 1700, ease: "inOut(3)" } as const;

/** Draws the yellow line, with the dot travelling at its tip when there is one. */
function drawRoute(root: HTMLDivElement) {
  const line = root.querySelector<SVGPathElement>(".route-line");
  if (!line) return;
  animate(line, { strokeDashoffset: [1, 0], ...DRAWING });

  const van = root.querySelector<SVGCircleElement>(".route-van");
  if (!van || !root.checkVisibility()) return;
  const trip = { distance: 0 };
  animate(trip, {
    distance: line.getTotalLength(),
    ...DRAWING,
    onUpdate: () => {
      const { x, y } = line.getPointAtLength(trip.distance);
      van.setAttribute("cx", String(x));
      van.setAttribute("cy", String(y));
    },
  });
}

/** A route map that draws its line when it appears. Give it a new key to draw a new route. */
export function DrawnRouteMap({ className, ...props }: React.ComponentProps<typeof RouteMap>) {
  const root = useRef<HTMLDivElement>(null);
  useAnimations(root, drawRoute);
  return (
    <div ref={root} className={className}>
      <RouteMap {...props} isDrawn className="size-full" />
    </div>
  );
}
