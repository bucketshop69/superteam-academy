"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useI18n } from "@/i18n/i18n-provider";
import { onchainService } from "@/lib/services/onchain-service";
import type { LeaderboardSnapshot } from "@/lib/types/onchain";

type Timeframe = "weekly" | "monthly" | "all-time";

const TIMEFRAMES: Timeframe[] = ["weekly", "monthly", "all-time"];

export default function LeaderboardPage() {
  const { messages } = useI18n();
  const { publicKey } = useWallet();
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe>("all-time");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeaderboard() {
      try {
        const next = await onchainService.getLeaderboard(100);
        if (!isMounted) {
          return;
        }
        setSnapshot(next);
      } catch {
        if (!isMounted) {
          return;
        }
        setError("Failed to load on-chain leaderboard.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadLeaderboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const walletAddress = publicKey?.toBase58() ?? null;
  const entries = useMemo(() => snapshot?.entries ?? [], [snapshot]);

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-44 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">{messages.header.nav.leaderboard}</h1>
        <p className="text-sm text-destructive">{error}</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h1 className="text-3xl font-semibold tracking-tight">{messages.header.nav.leaderboard}</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Indexed from Token-2022 XP balances on the configured Solana cluster.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {TIMEFRAMES.map((value) => (
            <button
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                timeframe === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-secondary text-secondary-foreground hover:bg-muted"
              }`}
              key={value}
              onClick={() => setTimeframe(value)}
              type="button"
            >
              {value}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Timeframe filter is currently UI-only; rankings represent all-time on-chain XP.
        </p>
      </div>

      <article className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>XP Mint: {snapshot?.xpMint ?? "-"}</span>
          <span>Updated: {snapshot ? new Date(snapshot.updatedAt).toLocaleString() : "-"}</span>
        </div>

        {entries.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No XP holders found yet.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {entries.map((entry) => {
              const isCurrentWallet = walletAddress === entry.wallet;
              return (
                <div
                  className={`grid gap-2 rounded-lg border px-3 py-3 md:grid-cols-[80px_1fr_140px_120px_140px] ${
                    isCurrentWallet
                      ? "border-primary/60 bg-primary/10"
                      : "border-border bg-background/60"
                  }`}
                  key={entry.wallet}
                >
                  <p className="text-sm font-semibold">#{entry.rank}</p>
                  <p className="font-mono text-xs break-all">{entry.wallet}</p>
                  <p className="text-sm font-semibold">{entry.xp} XP</p>
                  <p className="text-sm">Level {entry.level}</p>
                  <a
                    className="text-xs font-semibold text-primary hover:underline"
                    href={entry.walletExplorerUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    View on Explorer
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
