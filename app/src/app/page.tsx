"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/i18n-provider";

export default function Home() {
  const { messages } = useI18n();
  const landing = messages.landing;

  return (
    <section className="space-y-14">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-10">
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative space-y-6">
          <p className="inline-flex rounded-full border border-border bg-background/80 px-3 py-1 text-xs tracking-wide text-muted-foreground uppercase">
            {landing.badge}
          </p>
          <h1 className="max-w-4xl text-4xl leading-tight font-semibold tracking-tight md:text-5xl">
            {landing.title}
          </h1>
          <p className="max-w-2xl text-muted-foreground">{landing.description}</p>

          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              href="/dashboard"
            >
              {landing.primaryCta}
            </Link>
            <Link
              className="rounded-lg border border-border bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-muted"
              href="/courses"
            >
              {landing.secondaryCta}
            </Link>
          </div>

          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-xs text-muted-foreground uppercase">{landing.tracks}</p>
              <p className="mt-1 text-xl font-semibold">{landing.tracksValue}</p>
            </div>
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-xs text-muted-foreground uppercase">{landing.learners}</p>
              <p className="mt-1 text-xl font-semibold">{landing.learnersValue}</p>
            </div>
            <div className="rounded-xl border border-border bg-background/70 p-4">
              <p className="text-xs text-muted-foreground uppercase">
                {landing.xpDistributed}
              </p>
              <p className="mt-1 text-xl font-semibold">{landing.xpDistributedValue}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-5">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">{landing.learningPathsTitle}</h2>
          <p className="max-w-3xl text-muted-foreground">{landing.learningPathsDescription}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {landing.learningPaths.map((path) => (
            <article className="rounded-xl border border-border bg-card p-5" key={path.name}>
              <h3 className="text-lg font-semibold">{path.name}</h3>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p>{path.level}</p>
                <p>{path.duration}</p>
                <p className="text-primary">{path.xp}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight">{landing.howItWorksTitle}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {landing.howItWorks.map((step, index) => (
            <article className="rounded-xl border border-border bg-card p-5" key={step.title}>
              <p className="text-xs text-muted-foreground">
                {landing.howItWorksStepLabel} {index + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight">{landing.featuredCoursesTitle}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {landing.featuredCourses.map((course) => (
            <article className="rounded-xl border border-border bg-card p-5" key={course.title}>
              <h3 className="text-base font-semibold">{course.title}</h3>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p>{course.lessons}</p>
                <p>{course.difficulty}</p>
                <p className="text-primary">{course.xp}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-2xl font-semibold tracking-tight">{landing.gamificationTitle}</h2>
          <p className="mt-2 text-muted-foreground">{landing.gamificationDescription}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {landing.gamificationStats.map((item) => (
              <div className="rounded-lg border border-border bg-background/70 p-3" key={item.label}>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 text-lg font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-2xl font-semibold tracking-tight">{landing.credentialTitle}</h2>
          <p className="mt-2 text-muted-foreground">{landing.credentialDescription}</p>
          <ul className="mt-5 space-y-2 text-sm">
            {landing.credentialPoints.map((point) => (
              <li className="rounded-lg border border-border bg-background/70 px-3 py-2" key={point}>
                {point}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-border bg-card p-8 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">{landing.finalCtaTitle}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          {landing.finalCtaDescription}
        </p>
        <div className="mt-6">
          <Link
            className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            href="/courses"
          >
            {landing.finalCtaButton}
          </Link>
        </div>
      </section>
    </section>
  );
}
