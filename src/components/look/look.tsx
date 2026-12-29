import { cn } from "@/lib/utils";

/** Keeps the light colours in dark mode. Dialogs need it too, because they render outside the page. */
export const LOOK_CLASS = "look";

/** A page that is always light, such as the ones people see before they sign in. */
export function Look({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(LOOK_CLASS, "flex min-h-dvh flex-1 flex-col", className)} {...props} />;
}
