"use client";

import { useSearchParams } from "next/navigation";
import { safeReturnUrl, withReturnUrl } from "@/lib/auth/return-url";
import { AuthLink } from "./auth-shell";

/** Switches between signing in and registering, and keeps the page the visitor was on the way to. */
export function SwitchAuthLink({ href, ...props }: React.ComponentProps<typeof AuthLink>) {
  const returnUrl = safeReturnUrl(useSearchParams().get("returnUrl"));
  return <AuthLink href={withReturnUrl(href, returnUrl)} {...props} />;
}
