"use client";

import Link from "next/link";
import { use } from "react";
import { useI18n } from "@/i18n/i18n-provider";

type PublicProfilePageProps = {
  params: Promise<{
    username: string;
  }>;
};

export default function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = use(params);
  const { messages } = useI18n();
  const labels = messages.phase2.profile;

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-xs text-muted-foreground uppercase">{labels.title}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">@{username}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{labels.subtitle}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.credentials}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              Anchor Credential NFT
            </li>
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              DeFi Credential NFT
            </li>
          </ul>
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.achievements}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              Week Warrior
            </li>
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              Course Completer
            </li>
          </ul>
        </article>
      </div>

      <Link
        className="inline-flex rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
        href="/leaderboard"
      >
        {messages.header.nav.leaderboard}
      </Link>
    </section>
  );
}
