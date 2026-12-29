import { PIN_LENGTH } from "@/lib/delivery-pin";
import { cn } from "@/lib/utils";

export type PinTone = "typing" | "wrong" | "locked" | "done";

const FILLED: Record<PinTone, string> = {
  typing: "border-primary bg-primary text-primary-foreground",
  wrong: "border-[#FF8A70] bg-[#FF8A70] text-primary-foreground",
  locked: "border-[#5B9A84]",
  done: "border-navy bg-navy text-white",
};
const LINE: Record<PinTone, string> = {
  typing: "bg-primary",
  wrong: "bg-[#FF8A70]",
  locked: "bg-[#1B6551]",
  done: "bg-navy",
};

/** The PIN as stops on the yellow line, which reaches as far as the digits typed so far. */
export function PinStops({ digits, tone }: { digits: string; tone: PinTone }) {
  return (
    <div aria-hidden="true" className="relative flex justify-between">
      <span className={cn("absolute inset-x-6 top-1/2 h-2.5 -translate-y-1/2 bg-[#1B6551]", tone === "done" && "bg-navy")} />
      <span className="absolute inset-x-6 top-1/2 h-2.5 -translate-y-1/2">
        <span
          className={cn("block h-full origin-left transition-transform duration-200", LINE[tone])}
          style={{ transform: `scaleX(${Math.max(0, digits.length - 1) / (PIN_LENGTH - 1)})` }}
        />
      </span>
      {Array.from({ length: PIN_LENGTH }, (_, index) => (
        <span
          key={index}
          className={cn(
            "relative flex size-12.5 items-center justify-center rounded-full border-4 border-[#5B9A84] bg-[#0D4F3E] font-heading text-[23px] font-extrabold transition-colors",
            index < digits.length && FILLED[tone],
            tone === "typing" && index === digits.length && "border-white"
          )}
        >
          {digits[index]}
        </span>
      ))}
    </div>
  );
}
