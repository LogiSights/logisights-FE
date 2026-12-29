import type { ReactNode } from "react";
import Link from "next/link";
import { MapCredit, RouteMap } from "@/components/look/route-map";
import { cn } from "@/lib/utils";
import type { City } from "@/types/models";

export interface TrackedRoute {
  from: City;
  to: City;
  marker?: City;
  isLineActive: boolean;
}

const WHOLE_NETWORK: TrackedRoute = { from: "KISUMU", to: "MOMBASA", isLineActive: true };

/** The route on a map above the content on phones and beside it on wide screens. */
export function TrackingShell({
  route = WHOLE_NETWORK,
  reference,
  children,
}: {
  route?: TrackedRoute;
  reference?: string;
  children: ReactNode;
}) {
  const map = "absolute inset-0";
  return (
    <div className="flex flex-1 flex-col bg-card lg:flex-row">
      <div className="relative h-80 shrink-0 overflow-hidden border-b-8 border-primary bg-navy text-white lg:sticky lg:top-0 lg:h-dvh lg:w-[52%] lg:border-r-10 lg:border-b-0">
        <RouteMap
          {...route}
          size={{ width: 390, height: 312 }}
          padding={{ top: 390, right: 90, bottom: 210, left: 90 }}
          className={cn(map, "lg:hidden")}
        />
        <RouteMap
          {...route}
          size={{ width: 660, height: 800 }}
          padding={{ top: 130, right: 90, bottom: 90, left: 100 }}
          className={cn(map, "hidden lg:block")}
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-navy/85 to-transparent" />
        <div className="absolute inset-x-5 top-5 flex items-baseline justify-between gap-4 lg:inset-x-10 lg:top-8">
          <Link
            href="/"
            className="rounded-md font-heading text-[22px] font-extrabold tracking-tight outline-offset-4 focus-visible:outline-3 focus-visible:outline-white lg:text-[25px]"
          >
            LogiSight
          </Link>
          {reference && <span className="font-bold">{reference}</span>}
        </div>
        <MapCredit className="absolute bottom-2 left-2.5 lg:bottom-4 lg:left-10" />
      </div>
      <main className="flex flex-1 justify-center px-5 py-6 lg:items-center lg:px-10 lg:py-12">
        <div className="flex w-full max-w-[460px] flex-col gap-5">{children}</div>
      </main>
    </div>
  );
}
