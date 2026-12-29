"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { withReturnUrl } from "@/lib/auth/return-url";
import { homeForRole, roleForPath } from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/shared/app-header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isHydrated, isUnreachable, retry } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const requiredRole = roleForPath(pathname);

  useEffect(() => {
    if (!isHydrated || isUnreachable) return;
    if (!user) {
      router.replace(withReturnUrl("/login", pathname + window.location.search));
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      router.replace(homeForRole(user.role));
    }
  }, [isHydrated, isUnreachable, user, requiredRole, pathname, router]);

  if (isUnreachable) {
    return (
      <div role="alert" className="flex min-h-screen flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          LogiSight is not reachable right now. You are still signed in.
        </p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  }

  if (!isHydrated || !user || (requiredRole && user.role !== requiredRole)) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-muted-foreground" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader user={user} />
      <main className="flex-1 px-4 py-6 sm:px-7 print:bg-white print:p-0">{children}</main>
    </div>
  );
}
