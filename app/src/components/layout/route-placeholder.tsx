"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/i18n-provider";

type RoutePlaceholderProps = {
  title: string;
  description: string;
};

export function RoutePlaceholder({ title, description }: RoutePlaceholderProps) {
  const { messages } = useI18n();

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-2xl text-muted-foreground">{description}</p>
      <div className="flex flex-wrap gap-2 pt-2">
        <Link
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          href="/"
        >
          {messages.common.backToLanding}
        </Link>
        <Link
          className="rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-muted"
          href="/courses"
        >
          {messages.common.goToCourses}
        </Link>
      </div>
    </section>
  );
}
