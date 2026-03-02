"use client";

import { useI18n } from "@/i18n/i18n-provider";

export function AppFooter() {
  const { messages } = useI18n();

  return (
    <footer className="border-t border-border bg-card/60">
      <div className="flex w-full items-center justify-between px-4 py-4 text-xs text-muted-foreground md:px-6">
        <p>{messages.footer.brand}</p>
        <p>{messages.footer.tagline}</p>
      </div>
    </footer>
  );
}
