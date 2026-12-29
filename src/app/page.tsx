import Link from "next/link";
import { Delivery, Questions } from "@/components/home/details";
import { HomeHero } from "@/components/home/hero";
import { HomeLinks } from "@/components/home/home-links";
import { PinSection } from "@/components/home/pin-section";
import { Prices } from "@/components/home/prices";
import { Steps } from "@/components/home/steps";
import { Look } from "@/components/look/look";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FOCUS = "outline-offset-4 focus-visible:outline-3 focus-visible:outline-white";

function Header() {
  return (
    <header className="relative z-10 border-b-6 border-primary bg-navy text-white">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-5 px-4 sm:px-7">
        <Link href="/" className={cn("rounded-md font-heading text-xl font-extrabold tracking-tight", FOCUS)}>
          LogiSight
        </Link>
        <nav aria-label="Account" className="flex items-center gap-5">
          <HomeLinks />
        </nav>
      </div>
    </header>
  );
}

function Work() {
  return (
    <section className="mx-auto flex w-full max-w-[1240px] flex-col items-start border-t border-border gap-6 px-5 py-14 sm:px-7 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:py-16">
      <div className="flex flex-col gap-3">
        <h2 className="text-2xl leading-tight font-extrabold tracking-tight lg:text-[30px]">
          Drive for us, or run a pickup point
        </h2>
        <p className="max-w-[62ch] leading-relaxed text-pretty text-muted-foreground">
          Drivers get parcels in their own town while they are online. Pickup agents check parcels in and hand them
          over. We check every new driver and agent before they start.
        </p>
      </div>
      <Link href="/register" className={cn(buttonVariants({ variant: "secondary", size: "xl" }), "shrink-0")}>
        Apply to join
      </Link>
    </section>
  );
}

function Footer() {
  const link = cn("rounded-md font-semibold hover:underline", FOCUS);
  return (
    <footer className="border-t-6 border-primary bg-navy text-white">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-5 py-8 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <p className="font-heading text-xl font-extrabold tracking-tight">LogiSight</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-3">
          <Link href="/track" className={link}>
            Track a parcel
          </Link>
          <Link href="/register" className={link}>
            Create an account
          </Link>
          <Link href="/login" className={link}>
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <Look>
      <Header />
      <main className="flex-1">
        <HomeHero />
        <Steps />
        <Prices />
        <Delivery />
        <PinSection />
        <Questions />
        <Work />
      </main>
      <Footer />
    </Look>
  );
}
