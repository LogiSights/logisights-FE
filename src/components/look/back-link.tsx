import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface BackTo {
  href: string;
  label: string;
}

/** Leads to a fixed page, so it also works for people who opened this page from a message. */
export function BackLink({ href, label }: BackTo) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 gap-1 rounded-[10px] px-2.5 text-[13px] self-start")}>
      <ArrowLeft aria-hidden="true" />
      {label}
    </Link>
  );
}
