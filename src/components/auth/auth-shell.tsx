import type { ReactNode } from "react";
import Link from "next/link";
import { BackLink, type BackTo } from "@/components/look/back-link";
import { MapCredit, RouteMap } from "@/components/look/route-map";
import { cn } from "@/lib/utils";

/** The map beside a form on wide screens, or above it on phones. Long forms hide it on phones. */
export function AuthShell({
  title,
  intro,
  headline = "Parcels between nine towns, from Eldoret to Malindi.",
  hasLongForm = false,
  back = { href: "/", label: "Back to home" },
  children,
}: {
  title: string;
  intro?: string;
  headline?: string;
  hasLongForm?: boolean;
  back?: BackTo;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col bg-card lg:flex-row">
      <div
        className={cn(
          "relative shrink-0 overflow-hidden border-b-8 border-primary bg-navy text-white",
          "lg:sticky lg:top-0 lg:h-dvh lg:w-[48%] lg:border-r-10 lg:border-b-0",
          hasLongForm ? "h-20" : "h-48"
        )}
      >
        <RouteMap
          from="KISUMU"
          to="MOMBASA"
          size={{ width: 610, height: 800 }}
          padding={{ top: 190, right: 70, bottom: 430, left: 90 }}
          className="absolute inset-0 hidden lg:block"
        />
        {!hasLongForm && (
          <RouteMap
            from="NAIROBI"
            to="MOMBASA"
            size={{ width: 390, height: 184 }}
            hasLabels={false}
            align="xMaxYMid"
            className="absolute inset-0 lg:hidden"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-navy/75 to-transparent to-55% lg:bg-linear-to-t lg:from-navy/90 lg:from-12% lg:to-36%"
        />
        <Link
          href="/"
          className="absolute top-5 left-5 rounded-md font-heading text-[20px] font-extrabold tracking-tight outline-offset-4 focus-visible:outline-3 focus-visible:outline-white lg:top-8 lg:left-10"
        >
          LogiSight
        </Link>
        <div className="absolute inset-x-10 bottom-4 hidden flex-col items-start gap-4 lg:flex">
          <p className="max-w-md font-heading text-[30px] leading-[1.05] font-extrabold tracking-tight text-balance">
            {headline}
          </p>
          <MapCredit />
        </div>
        {!hasLongForm && <MapCredit className="absolute bottom-2 left-2.5 lg:hidden" />}
      </div>

      <main className="flex flex-1 justify-center px-5 py-7 lg:items-center lg:px-10 lg:py-12">
        <div className="flex w-full max-w-[440px] flex-col gap-6">
          <BackLink {...back} />
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[26px] leading-[1.03] font-extrabold tracking-tight text-balance lg:text-[32px]">
              {title}
            </h1>
            {intro && <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">{intro}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

/** One line under a form that leads somewhere else, such as from signing in to registering. */
export function AuthLink({ question, href, children }: { question?: string; href: string; children: ReactNode }) {
  return (
    <p className="text-muted-foreground">
      {question}{" "}
      <Link href={href} className="font-bold text-secondary underline underline-offset-3">
        {children}
      </Link>
    </p>
  );
}
