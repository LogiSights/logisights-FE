import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { cn } from "@/lib/utils";

const heading = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const body = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

/** Also goes on dialogs, which render outside the page and would miss the colours otherwise. */
export const LOOK_CLASS = cn("look", heading.variable, body.variable);

/** Gives everything inside it the new colours and fonts. */
export function Look({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(LOOK_CLASS, "flex min-h-dvh flex-1 flex-col", className)} {...props} />;
}
