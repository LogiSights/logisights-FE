"use client";

import { useApi } from "@/lib/api/use-api";
import { CITY_LABELS } from "@/lib/labels";
import { parcelPrice } from "@/lib/sender/prices";
import { PARCEL_SIZES } from "@/lib/sender/schemas";
import type { City, PriceList } from "@/types/models";

const WEIGHTS = [1, 5, 10];
const EXAMPLES: { from: City; to: City }[] = [
  { from: "NAIROBI", to: "NAIROBI" },
  { from: "NAIROBI", to: "THIKA" },
  { from: "NAIROBI", to: "MOMBASA" },
  { from: "KISUMU", to: "MOMBASA" },
  { from: "ELDORET", to: "MALINDI" },
];

/** What a few parcels cost, worked out from the same prices as a booking. */
export function Prices() {
  const { data: prices } = useApi<PriceList>("/public/prices");
  return (
    <section className="bg-card">
      <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-14 sm:px-7 lg:grid-cols-[1fr_1.35fr] lg:gap-20 lg:py-20">
        <div className="flex flex-col gap-5">
          <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">
            You see the price before you book
          </h2>
          <p className="max-w-[48ch] leading-relaxed text-pretty text-muted-foreground">
            Weight sets the price. Between towns the distance counts too.
            {prices && ` It starts at Ksh ${prices.baseKes}, plus Ksh ${prices.perKgKes} for each kilogram.`} Pay
            with M&#8209;Pesa when you book, or let the person receiving it pay on delivery.
          </p>
          <div className="flex flex-col gap-2">
            <h3 className="font-bold">Sizes we take</h3>
            <ul className="flex flex-col gap-1.5 text-muted-foreground">
              {Object.values(PARCEL_SIZES).map(({ label }) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
        </div>
        {/* Keeps its height while the prices load, so the page does not jump. */}
        <div className="min-h-75">
          {prices && (
            <table className="w-full tabular-nums">
              <caption className="sr-only">Example prices in Kenyan shillings</caption>
              <thead>
                <tr className="border-b-4 border-primary text-left">
                  <th scope="col" className="py-3 pr-3 font-bold">
                    Ksh
                  </th>
                  {WEIGHTS.map((kg) => (
                    <th key={kg} scope="col" className="py-3 pl-3 text-right font-bold">
                      {kg} kg
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXAMPLES.map(({ from, to }) => (
                  <tr key={`${from}-${to}`} className="border-b border-border">
                    <th scope="row" className="py-3.5 pr-3 text-left font-semibold">
                      {from === to ? "Within one town" : `${CITY_LABELS[from]} to ${CITY_LABELS[to]}`}
                    </th>
                    {WEIGHTS.map((kg) => (
                      <td key={kg} className="py-3.5 pl-3 text-right">
                        {parcelPrice(prices, from, to, kg).toLocaleString()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
