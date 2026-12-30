import { Dialog } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";
import { LOOK_CLASS } from "./look";

/** The full screens staff use while they stand in front of the recipient. */
export const STAFF_SCREEN = cn(
  LOOK_CLASS,
  "fixed inset-y-0 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col overflow-y-auto bg-card text-base outline-none"
);
export const STAFF_SCREEN_BACKDROP = "fixed inset-0 z-50 bg-[#07301F]/80";

export function StaffHeader({
  recipientName,
  recipientPhone,
  title,
  message,
  onBack,
  className,
  children,
}: {
  recipientName: string;
  recipientPhone: string;
  title: string;
  message: string;
  onBack: () => void;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header
      className={cn(
        "flex min-h-[320px] flex-col border-b-8 border-primary bg-[#0D4F3E] px-5 pt-4 pb-7 text-white",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="min-h-11 rounded-md font-bold outline-offset-4 focus-visible:outline-3 focus-visible:outline-white"
          onClick={onBack}
        >
          Back
        </button>
        <a
          href={`tel:+${recipientPhone.replace(/\D/g, "")}`}
          className="flex min-h-11 items-center rounded-[14px] bg-white px-4.5 font-extrabold text-secondary outline-offset-3 focus-visible:outline-3 focus-visible:outline-white"
        >
          Call {firstNameOf(recipientName)}
        </a>
      </div>
      <Dialog.Title className="mt-5 font-heading text-[38px] leading-[1.02] font-extrabold tracking-tight text-balance">
        {title}
      </Dialog.Title>
      <Dialog.Description role="status" className="mt-3 mb-6 text-[15px] leading-snug text-pretty">
        {message}
      </Dialog.Description>
      {children}
    </header>
  );
}

export const firstNameOf = (name: string) => name.trim().split(/\s+/)[0];
