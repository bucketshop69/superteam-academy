"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { engagementService } from "@/lib/services/engagement-service";

import { AppFooter } from "./app-footer";
import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const showSidebar = pathname !== "/";

  useEffect(() => {
    void engagementService.recordDailyActivity();
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <div className="flex w-full">
        {showSidebar ? <AppSidebar /> : null}
        <main className="min-h-[calc(100vh-8rem)] flex-1 px-4 py-8 md:px-6">
          <div className={showSidebar ? "w-full" : "mx-auto w-full max-w-6xl"}>{children}</div>
        </main>
      </div>
      <AppFooter />
    </div>
  );
}
