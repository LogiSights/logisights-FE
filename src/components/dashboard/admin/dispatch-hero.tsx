"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { HeroCard, HeroTitle, MapHero } from "@/components/look/map-hero";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { isNearby, rankDrivers } from "@/lib/admin/drivers";
import { api } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS, destinationOf, PARCEL_TYPE_LABELS } from "@/lib/labels";
import { driverCity } from "@/lib/parcel-status";
import { WHOLE_NETWORK } from "@/lib/sender/tracking";
import { cn } from "@/lib/utils";
import type { AdminDriver, AdminParcelPage, Parcel } from "@/types/models";

const REFRESH_MS = 30_000;
const SHOWN = 3;

const routeName = ({ originCity, city }: Parcel) =>
  originCity === city ? `Within ${CITY_LABELS[city]}` : `${CITY_LABELS[originCity]} to ${CITY_LABELS[city]}`;

/** Parcels to collect or take over that have no driver, on the map, with the best driver for the chosen one. */
export function DispatchHero() {
  const waiting = useApi<AdminParcelPage>(`/admin/parcels?needsDriver=true&size=${SHOWN}`, REFRESH_MS);
  const { data: drivers, reload: reloadDrivers } = useApi<AdminDriver[]>("/admin/drivers", REFRESH_MS);
  const { run, isBusy } = useAction();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const parcels = waiting.data?.items.map(({ parcel }) => parcel) ?? [];
  const total = waiting.data?.total ?? 0;
  const selected = parcels.find(({ id }) => id === selectedId) ?? parcels[0];
  const online = drivers?.filter(({ available }) => available) ?? [];
  // The driver who brought a parcel here is not the one to take it over.
  const best =
    selected &&
    rankDrivers(online, driverCity(selected)).find(
      (driver) => isNearby(driver, driverCity(selected)) && driver.id !== selected.driverId
    );

  async function handleAssign(parcel: Parcel, driver: AdminDriver) {
    await run(
      () => api(`/admin/parcels/${parcel.id}/assign-driver`, "PATCH", { driverId: driver.id }),
      `${parcel.trackingId} assigned to ${driver.name}`
    );
    waiting.reload();
    reloadDrivers();
  }

  return (
    <MapHero
      route={selected ? { from: selected.originCity, to: selected.city, isLineActive: true } : WHOLE_NETWORK}
    >
      <HeroCard className="lg:w-[370px]">
        <HeroTitle>
          {!waiting.data
            ? "Today"
            : total === 0
              ? "Every parcel has a driver"
              : `${total} ${total === 1 ? "parcel is" : "parcels are"} waiting for a driver`}
        </HeroTitle>
        {parcels.length > 0 && (
          <ul className="-mx-2 flex flex-col gap-1">
            {parcels.map((parcel) => (
              <li key={parcel.id}>
                <button
                  type="button"
                  aria-pressed={parcel === selected}
                  onClick={() => setSelectedId(parcel.id)}
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-[14px] px-3 py-2.5 text-left focus-visible:outline-3 focus-visible:outline-ring",
                    parcel === selected ? "bg-accent text-accent-foreground ring-2 ring-secondary" : "hover:bg-muted"
                  )}
                >
                  <span className="font-heading text-base leading-tight font-bold">{routeName(parcel)}</span>
                  <span className="flex justify-between gap-2 text-sm opacity-80">
                    <span>
                      {parcel.weightKg} kg {PARCEL_TYPE_LABELS[parcel.parcelType].toLowerCase()}
                    </span>
                    <span>
                      {parcel.status === "ARRIVED"
                        ? `Arrived in ${CITY_LABELS[parcel.city]}`
                        : `Booked ${formatDistanceToNowStrict(new Date(parcel.createdAt))} ago`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {drivers && (
          <div className="flex flex-col gap-1.5 border-t-2 border-muted pt-4">
            <h2 className="text-base font-bold">
              {online.length === 0 ? "No drivers are online" : `Drivers online (${online.length})`}
            </h2>
            <ul className="flex flex-col gap-1.5">
              {online.slice(0, SHOWN).map(({ id, name, baseCity, openParcels }) => (
                <li key={id} className="flex justify-between gap-3">
                  <span className="font-semibold">{name}</span>
                  <span className="text-right text-muted-foreground">
                    {baseCity ? CITY_LABELS[baseCity] : "No city"}, {openParcels} open
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </HeroCard>

      {selected && (
        <HeroCard className="lg:w-[390px] lg:self-end">
          <div className="flex justify-between gap-3 text-sm text-muted-foreground">
            <span className="font-bold">{selected.trackingId}</span>
            <span>{selected.weightKg} kg</span>
          </div>
          <h2 className="text-[20px] leading-tight font-extrabold tracking-tight">{routeName(selected)}</h2>
          <p className="text-muted-foreground">
            For {selected.recipientName}, {destinationOf(selected)}.
            {drivers && !best && ` No other driver in ${CITY_LABELS[driverCity(selected)]} is online.`}
          </p>
          <div className="flex gap-2">
            {best && (
              <Button size="lg" className="min-w-0 flex-1" disabled={isBusy} onClick={() => handleAssign(selected, best)}>
                <span className="truncate">Give to {best.name}</span>
              </Button>
            )}
            <Link
              href="/admin/parcels"
              className={cn(buttonVariants({ variant: best ? "outline" : "default", size: "lg" }), !best && "flex-1")}
            >
              {best ? "Other" : "Choose a driver"}
            </Link>
          </div>
        </HeroCard>
      )}
    </MapHero>
  );
}
