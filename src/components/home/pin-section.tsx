import { PinStops } from "@/components/look/pin-stops";

/** Explains the delivery PIN with the same row of stops drivers fill in at the door. */
export function PinSection() {
  return (
    <section className="bg-navy text-white">
      <div className="mx-auto grid w-full max-w-[1320px] gap-12 px-5 py-16 sm:px-7 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20 lg:py-28">
        <div className="mx-auto w-full max-w-[520px] lg:order-first">
          <PinStops digits="4071" tone="typing" />
        </div>
        <div className="order-first flex flex-col gap-4 lg:order-last">
          <h2 className="text-[36px] leading-[1.03] font-extrabold tracking-tight text-balance lg:text-[52px]">
            No PIN, no parcel
          </h2>
          <p className="max-w-[48ch] text-lg leading-relaxed text-pretty text-white/85">
            Every parcel has its own six-digit PIN. The sender sees it, and we email it to the person waiting if you
            give us their address. The driver never sees it and has to ask for it at the door.
          </p>
        </div>
      </div>
    </section>
  );
}
