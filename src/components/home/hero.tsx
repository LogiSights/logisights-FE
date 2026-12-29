"use client";

import { useState } from "react";
import Link from "next/link";
import { ChoicePicker } from "@/components/auth/choice-picker";
import { DrawnRouteMap } from "@/components/look/drawn-route-map";
import { RollingNumber } from "@/components/look/rolling-number";
import { MapCredit } from "@/components/look/route-map";
import { TrackForm } from "@/components/tracking/track-form";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth/auth-context";
import { withReturnUrl } from "@/lib/auth/return-url";
import { CITY_LABELS } from "@/lib/labels";
import { bookingPath, type BookingStart } from "@/lib/sender/booking-start";
import { estimateCost } from "@/lib/sender/schemas";
import { cn } from "@/lib/utils";
import type { City } from "@/types/models";

const MAX_KG = 30;
const NETWORK = { from: "KISUMU", to: "MOMBASA" } as const;

function SendForm({ start, onChange }: { start: BookingStart; onChange: (change: Partial<BookingStart>) => void }) {
  const { user } = useAuth();
  const path = bookingPath(start);
  return (
    <div className="flex flex-col gap-5">
      <ChoicePicker
        legend="From"
        name="from"
        options={CITY_LABELS}
        selected={start.originCity}
        onChange={(event) => onChange({ originCity: event.target.value as City })}
      />
      <ChoicePicker
        legend="To"
        name="to"
        options={CITY_LABELS}
        selected={start.city}
        onChange={(event) => onChange({ city: event.target.value as City })}
      />
      <div>
        <div className="flex justify-between font-bold">
          <label htmlFor="weight">Weight</label>
          <span className="tabular-nums">{start.weight} kg</span>
        </div>
        <input
          id="weight"
          type="range"
          min={1}
          max={MAX_KG}
          value={start.weight}
          aria-valuetext={`${start.weight} kilograms`}
          onChange={(event) => onChange({ weight: Number(event.target.value) })}
          className="h-10 w-full cursor-pointer accent-secondary focus-visible:outline-3 focus-visible:outline-ring"
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-t-2 border-muted pt-5">
        <p className="flex flex-col">
          <span className="text-muted-foreground">You pay</span>
          <span className="font-heading text-[26px] leading-tight font-extrabold tracking-tight whitespace-nowrap">
            Ksh <RollingNumber value={estimateCost(start.weight)} />
          </span>
        </p>
        <Link
          href={user ? path : withReturnUrl("/register", path)}
          className={cn(buttonVariants({ size: "xl" }), "flex-1")}
        >
          Book it
        </Link>
      </div>
    </div>
  );
}

/** Start a booking or find a parcel. The map shows the chosen route. */
export function HomeHero() {
  const [start, setStart] = useState<BookingStart>({ originCity: "NAIROBI", city: "MOMBASA", weight: 3 });
  const isSameCity = start.originCity === start.city;
  const map = {
    from: start.originCity,
    to: start.city,
    frame: NETWORK,
    marker: isSameCity ? start.city : undefined,
    hasVan: !isSameCity,
  };
  const route = `${start.originCity}-${start.city}`;

  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <DrawnRouteMap
        key={`${route}-phone`}
        {...map}
        size={{ width: 390, height: 260 }}
        padding={{ top: 330, right: 110, bottom: 200, left: 130 }}
        className="absolute inset-x-0 top-0 h-68 lg:hidden"
      />
      <DrawnRouteMap
        key={route}
        {...map}
        size={{ width: 1100, height: 680 }}
        padding={{ top: 170, right: 150, bottom: 170, left: 900 }}
        align="xMaxYMid"
        isWide
        className="absolute inset-0 hidden lg:block"
      />
      <div className="relative mx-auto flex max-w-[1240px] flex-col px-3 pt-63 pb-4 sm:px-7 lg:min-h-[calc(100dvh-72px)] lg:justify-center lg:py-10">
        <div className="flex w-full flex-col gap-5 rounded-[24px] bg-card p-5 shadow-xl lg:w-[430px] lg:p-7">
          <h1 className="text-[28px] leading-[1.08] font-extrabold tracking-tight text-balance lg:text-[34px]">
            Where is your parcel going?
          </h1>
          <Tabs defaultValue="send" className="gap-5">
            <TabsList className="w-full">
              <TabsTrigger value="send">Send a parcel</TabsTrigger>
              <TabsTrigger value="track">Track a parcel</TabsTrigger>
            </TabsList>
            <TabsContent value="send" className="text-[15px]">
              <SendForm start={start} onChange={(change) => setStart((current) => ({ ...current, ...change }))} />
            </TabsContent>
            <TabsContent value="track" className="text-[15px]">
              <TrackForm />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <MapCredit className="absolute top-2 right-2.5 lg:top-auto lg:right-3 lg:bottom-3" />
    </section>
  );
}
