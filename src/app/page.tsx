import Link from "next/link";
import { PinSection } from "@/components/home/pin-section";
import { PriceCalculator } from "@/components/home/price-calculator";
import { Look } from "@/components/look/look";
import { MapCredit, RouteMap } from "@/components/look/route-map";
import { TrackForm } from "@/components/tracking/track-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FOCUS = "outline-offset-4 focus-visible:outline-3 focus-visible:outline-white";
const HEADING = "text-[36px] leading-[1.03] font-extrabold tracking-tight text-balance lg:text-[52px]";

const STEPS = [
  { title: "Book and pay", text: "Say what you are sending and where. Approve the M-Pesa prompt on your phone." },
  { title: "We collect it", text: "Your parcel goes to a driver in your city, and you hear when it is collected." },
  { title: "Follow it", text: "You and the person waiting see each step, from one city to the next." },
  { title: "Hand over with a PIN", text: "At the door or at a pickup point, only the right PIN completes the delivery." },
];

function Header() {
  return (
    <header className="relative z-10 border-b-6 border-primary bg-navy text-white lg:border-b-8">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-5 px-4 sm:px-7 lg:h-18 lg:gap-8">
        <Link href="/" className={cn("mr-auto rounded-md font-heading text-2xl font-extrabold tracking-tight", FOCUS)}>
          LogiSight
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 lg:gap-8">
          <a href="#price" className={cn("hidden rounded-md font-semibold hover:underline sm:block", FOCUS)}>
            Prices
          </a>
          <Link href="/login" className={cn("rounded-md font-semibold hover:underline", FOCUS)}>
            Sign in
          </Link>
          <Link href="/register" className={cn(buttonVariants(), FOCUS)}>
            Send a parcel
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <RouteMap
        from="KISUMU"
        to="MOMBASA"
        size={{ width: 390, height: 300 }}
        padding={{ top: 240, right: 90, bottom: 200, left: 110 }}
        isDrawn
        className="absolute inset-x-0 top-0 h-80 lg:hidden"
      />
      <RouteMap
        from="KISUMU"
        to="MOMBASA"
        size={{ width: 1100, height: 680 }}
        padding={{ top: 170, right: 150, bottom: 170, left: 900 }}
        align="xMaxYMid"
        isWide
        isDrawn
        className="absolute inset-0 hidden lg:block"
      />
      <div className="relative mx-auto flex max-w-[1320px] flex-col px-3 pt-70 pb-5 sm:px-7 lg:min-h-[calc(100dvh-80px)] lg:justify-center lg:py-14">
        <div className="flex w-full flex-col gap-6 rounded-[26px] bg-card p-6 shadow-xl lg:w-[500px] lg:p-9">
          <h1 className="text-[42px] leading-none font-extrabold tracking-[-0.035em] text-balance lg:text-[60px]">
            Send a parcel to Nairobi, Mombasa or Kisumu
          </h1>
          <p className="text-lg leading-snug text-pretty lg:text-xl">
            Pay with M-Pesa, follow each step, and hand it over with a PIN.
          </p>
          <Link href="/register" className={cn(buttonVariants({ size: "xl" }))}>
            Send a parcel
          </Link>
          <div className="border-t-2 border-muted pt-6">
            <h2 className="mb-3 text-xl font-bold">Waiting for one?</h2>
            <TrackForm buttonVariant="secondary" />
          </div>
        </div>
      </div>
      <MapCredit className="absolute top-2 left-2.5 lg:top-auto lg:right-3 lg:bottom-3 lg:left-auto" />
    </section>
  );
}

function Steps() {
  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-7 lg:py-28">
      <h2 className={cn(HEADING, "max-w-[14ch]")}>From your hands to theirs</h2>
      <ol className="mt-10 grid lg:mt-16 lg:grid-cols-4">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className="relative flex gap-5 pb-9 last:pb-0 lg:flex-col lg:gap-6 lg:pr-8 lg:pb-0">
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-4 bottom-[-1rem] left-3 w-2 bg-primary lg:top-3 lg:right-0 lg:bottom-auto lg:left-4 lg:h-2 lg:w-full"
              />
            )}
            <span
              aria-hidden="true"
              className="relative size-8 shrink-0 rounded-full border-7 border-secondary bg-primary"
            />
            <div className="flex flex-col gap-2">
              <h3 className="text-2xl leading-tight font-bold">{title}</h3>
              <p className="max-w-[34ch] text-[17px] leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Work() {
  return (
    <section className="mx-auto grid w-full max-w-[1320px] gap-8 px-5 py-16 sm:px-7 lg:grid-cols-2 lg:items-center lg:py-28">
      <h2 className={cn(HEADING, "max-w-[15ch]")}>Drive for us, or run a pickup point</h2>
      <div className="flex flex-col items-start gap-6">
        <p className="max-w-[52ch] text-lg leading-relaxed text-pretty">
          Drivers get parcels from their own city while they are online. Pickup agents check parcels in and hand them
          over. We check every new driver and agent before they start.
        </p>
        <Link href="/register" className={cn(buttonVariants({ variant: "secondary", size: "xl" }))}>
          Apply to join
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  const link = cn("rounded-md font-semibold hover:underline", FOCUS);
  return (
    <footer className="border-t-8 border-primary bg-navy text-white">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-10 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <p className="font-heading text-3xl font-extrabold tracking-tight">LogiSight</p>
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
        <Hero />
        <Steps />
        <PriceCalculator />
        <PinSection />
        <Work />
      </main>
      <Footer />
    </Look>
  );
}
