"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-context";
import { homeForRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const FOCUS = "outline-offset-4 focus-visible:outline-3 focus-visible:outline-white";

/** Signed-in visitors go straight to their own page. */
export function HomeLinks() {
  const { user } = useAuth();
  if (user) {
    return (
      <Link href={homeForRole(user.role)} className={cn(buttonVariants(), FOCUS)}>
        Go to your page
      </Link>
    );
  }
  return (
    <>
      <Link href="/login" className={cn("rounded-md font-semibold hover:underline", FOCUS)}>
        Sign in
      </Link>
      <Link href="/register" className={cn(buttonVariants(), FOCUS)}>
        Create account
      </Link>
    </>
  );
}
