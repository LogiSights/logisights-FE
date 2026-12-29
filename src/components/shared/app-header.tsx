"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/hooks/use-theme";
import { errorMessage } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { homeForRole } from "@/lib/auth/roles";
import { ROLE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { User } from "@/types/models";
import { NAV_ITEMS } from "./nav-config";
import { NotificationBell } from "./notification-bell";

const FOCUS = "outline-offset-2 focus-visible:outline-3 focus-visible:outline-white";

function AccountMenu({ user }: { user: User }) {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${user.name}`}
        className={cn("size-11 rounded-full bg-primary font-bold text-primary-foreground", FOCUS)}
      >
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={14} className="w-64 rounded-[16px] p-1.5">
        <div className="flex flex-col px-3 py-2">
          <span className="text-base font-bold">{user.name}</span>
          <span className="text-[15px] break-words text-muted-foreground">
            {ROLE_LABELS[user.role]}, {user.email}
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="gap-2.5 px-3 py-2.5 text-[15px]" onClick={toggleTheme}>
          {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          {isDark ? "Light theme" : "Dark theme"}
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2.5 px-3 py-2.5 text-[15px]" onClick={handleLogout}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Logo and sections on the left, notifications and the account on the right. Sections get their own row on phones. */
export function AppHeader({ user }: { user: User }) {
  const pathname = usePathname();
  const items = NAV_ITEMS[user.role];

  return (
    <header className="sticky top-0 z-40 border-b-6 border-primary bg-navy text-white lg:border-b-8 print:hidden">
      <div className="flex flex-wrap items-center gap-x-8 px-4 sm:px-7">
        <Link
          href={homeForRole(user.role)}
          className={cn("rounded-md font-heading text-2xl font-extrabold tracking-tight", FOCUS)}
        >
          LogiSight
        </Link>
        <div className="ml-auto flex h-16 items-center gap-2 lg:order-last">
          <NotificationBell className="text-white hover:bg-white/15 hover:text-white" />
          <AccountMenu user={user} />
        </div>
        {items.length > 1 && (
          <nav
            aria-label="Main"
            className="scrollbar-none -mx-4 flex w-[calc(100%+2rem)] gap-6 overflow-x-auto px-4 lg:mx-0 lg:w-auto lg:px-0"
          >
            {items.map(({ href, label }) => {
              const isCurrent = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "flex h-12 shrink-0 items-center border-b-4 pt-1 transition-colors lg:h-16 -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white",
                    isCurrent ? "border-primary font-bold" : "border-transparent text-white/85 hover:text-white"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
