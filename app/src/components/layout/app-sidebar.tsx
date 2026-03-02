"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/i18n-provider";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const { messages } = useI18n();
  const sidebarLinks = [
    { href: "/dashboard", label: messages.sidebar.myDashboard },
    { href: "/courses", label: messages.sidebar.myCourses },
    { href: "/leaderboard", label: messages.sidebar.leaderboard },
    { href: "/profile", label: messages.sidebar.achievements },
    { href: "/settings", label: messages.sidebar.settings },
  ];
  const isActivePath = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card/50 p-4 lg:block">
      <div className="space-y-2">
        {sidebarLinks.map((link) => (
          <Link
            className={cn(
              "block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
              isActivePath(link.href) && "bg-muted text-foreground"
            )}
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-border bg-secondary p-3">
        <p className="text-xs text-muted-foreground">{messages.sidebar.currentStreak}</p>
        <p className="mt-1 text-lg font-semibold text-foreground">{messages.sidebar.streakDays}</p>
      </div>
    </aside>
  );
}
