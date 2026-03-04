"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useI18n } from "@/i18n/i18n-provider";
import type { Locale } from "@/i18n/messages";
import { cn } from "@/lib/utils";

const LOCALES: Locale[] = ["en", "pt-BR", "es"];

export function AppHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { locale, setLocale, messages } = useI18n();
  const auth = useAuth();
  const { connected, connecting, disconnect, publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const navLinks = [
    { href: "/courses", label: messages.header.nav.courses },
    { href: "/dashboard", label: messages.header.nav.dashboard },
    { href: "/leaderboard", label: messages.header.nav.leaderboard },
    { href: "/profile", label: messages.header.nav.profile },
  ];
  const mobileLinks = [...navLinks, { href: "/settings", label: messages.header.nav.settings }];
  const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : "";
  const authLabel = auth.email
    ? auth.email
    : auth.userId
      ? `${auth.userId.slice(0, 10)}...`
      : "Authenticated";
  const showWalletAdapterControls = auth.mode === "mock";
  const isActivePath = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="border-b border-border bg-card/80 backdrop-blur">
      <div className="flex h-16 w-full items-center justify-between px-4 md:px-6">
        <Link className="font-semibold tracking-tight text-foreground" href="/">
          {messages.header.brand}
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <Link
              className={cn(
                "rounded-md px-2 py-1 transition-colors hover:text-foreground",
                isActivePath(link.href) && "bg-muted text-foreground"
              )}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <select
            className="rounded-md border border-border bg-secondary px-2 py-1.5 text-xs text-secondary-foreground"
            aria-label={messages.header.languageLabel}
            onChange={(event) => setLocale(event.target.value as Locale)}
            value={locale}
          >
            {LOCALES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          {auth.authenticated ? (
            <button
              className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted"
              onClick={() => {
                void auth.logout();
              }}
              type="button"
            >
              {`Sign Out (${authLabel})`}
            </button>
          ) : (
            <button
              className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted"
              disabled={!auth.ready}
              onClick={() => auth.login()}
              type="button"
            >
              {auth.ready ? "Sign In" : "Loading Auth..."}
            </button>
          )}
          {showWalletAdapterControls ? (
            connected ? (
              <>
                <button className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
                  {shortAddress}
                </button>
                <button
                  className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted"
                  onClick={() => {
                    void disconnect();
                  }}
                  type="button"
                >
                  {messages.header.disconnectWallet}
                </button>
              </>
            ) : (
              <button
                className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground hover:bg-muted"
                onClick={() => setVisible(true)}
                type="button"
              >
                {connecting
                  ? messages.header.connectingWallet
                  : messages.header.connectWallet}
              </button>
            )
          ) : null}
        </div>

        <button
          aria-label={isMenuOpen ? messages.header.closeMenu : messages.header.openMenu}
          className="rounded-md border border-border bg-secondary p-2 text-secondary-foreground md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          type="button"
        >
          {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {isMenuOpen ? (
        <div className="border-t border-border bg-card p-3 md:hidden">
          <nav className="space-y-1">
            {mobileLinks.map((link) => (
              <Link
                className={cn(
                  "block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  isActivePath(link.href) && "bg-muted text-foreground"
                )}
                href={link.href}
                key={link.href}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 space-y-2 border-t border-border pt-3">
            <select
              aria-label={messages.header.languageLabel}
              className="w-full rounded-md border border-border bg-secondary px-2 py-2 text-xs text-secondary-foreground"
              onChange={(event) => setLocale(event.target.value as Locale)}
              value={locale}
            >
              {LOCALES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            {auth.authenticated ? (
              <button
                className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:bg-muted"
                onClick={() => {
                  setIsMenuOpen(false);
                  void auth.logout();
                }}
                type="button"
              >
                {`Sign Out (${authLabel})`}
              </button>
            ) : (
              <button
                className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:bg-muted"
                disabled={!auth.ready}
                onClick={() => {
                  setIsMenuOpen(false);
                  auth.login();
                }}
                type="button"
              >
                {auth.ready ? "Sign In" : "Loading Auth..."}
              </button>
            )}

            {showWalletAdapterControls ? (
              connected ? (
                <div className="flex items-center gap-2">
                  <button className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium text-foreground">
                    {shortAddress}
                  </button>
                  <button
                    className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:bg-muted"
                    onClick={() => {
                      setIsMenuOpen(false);
                      void disconnect();
                    }}
                    type="button"
                  >
                    {messages.header.disconnectWallet}
                  </button>
                </div>
              ) : (
                <button
                  className="w-full rounded-md border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground hover:bg-muted"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setVisible(true);
                  }}
                  type="button"
                >
                  {connecting
                    ? messages.header.connectingWallet
                    : messages.header.connectWallet}
                </button>
              )
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
