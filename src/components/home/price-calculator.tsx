"use client";

import { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { BASE_COST_KSH, COST_PER_KG_KSH, estimateCost } from "@/lib/sender/schemas";
import { cn } from "@/lib/utils";

const MAX_KG = 30;

/** The same price rule as booking, so the answer here is what the sender pays. */
export function PriceCalculator() {
  const [weight, setWeight] = useState(3);

  return (
    <section id="price" className="scroll-mt-4 bg-card">
      <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-5 py-16 sm:px-7 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20 lg:py-24">
        <div className="flex flex-col gap-4">
          <h2 className="text-[36px] leading-[1.03] font-extrabold tracking-tight text-balance lg:text-[52px]">
            One price between all three cities
          </h2>
          <p className="max-w-[44ch] text-lg leading-relaxed text-pretty text-muted-foreground">
            Ksh {BASE_COST_KSH} for each parcel, plus Ksh {COST_PER_KG_KSH} for each kilogram. Distance does not change
            it.
          </p>
        </div>
        <div className="flex flex-col gap-7 rounded-[26px] bg-background p-6 lg:p-9">
          <div className="flex items-end justify-between gap-4">
            <label htmlFor="weight" className="flex flex-col text-muted-foreground">
              Weight
              <span className="font-heading text-3xl font-extrabold text-foreground tabular-nums">{weight} kg</span>
            </label>
            <output
              htmlFor="weight"
              className="font-heading text-[44px] leading-none font-extrabold tracking-tight tabular-nums lg:text-[64px]"
            >
              Ksh {estimateCost(weight).toLocaleString()}
            </output>
          </div>
          <input
            id="weight"
            type="range"
            min={1}
            max={MAX_KG}
            value={weight}
            aria-valuetext={`${weight} kilograms`}
            onChange={(event) => setWeight(Number(event.target.value))}
            className="h-11 w-full cursor-pointer accent-secondary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring"
          />
          <Link href="/register" className={cn(buttonVariants({ size: "xl" }))}>
            Send it
          </Link>
        </div>
      </div>
    </section>
  );
}
