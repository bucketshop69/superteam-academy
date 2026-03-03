"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useI18n } from "@/i18n/i18n-provider";
import { courseService } from "@/lib/services/course-service";
import { engagementService } from "@/lib/services/engagement-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import { onchainService } from "@/lib/services/onchain-service";
import type { StreakData } from "@/lib/types/engagement";
import type { Course, CourseProgress } from "@/lib/types/course";

type DashboardModel = {
  courses: Course[];
  progressMap: Record<string, CourseProgress>;
};

function flattenLessonIds(course: Course) {
  return course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
}

function getNextLessonId(course: Course, progress: CourseProgress | null) {
  const lessonIds = flattenLessonIds(course);
  if (lessonIds.length === 0) {
    return null;
  }

  const completedSet = new Set(progress?.completedLessonIds ?? []);
  const next = lessonIds.find((id) => !completedSet.has(id));
  return next ?? lessonIds[lessonIds.length - 1];
}

export default function DashboardPage() {
  const { messages } = useI18n();
  const { connected, publicKey } = useWallet();
  const labels = messages.phase2.dashboard;
  const [model, setModel] = useState<DashboardModel>({
    courses: [],
    progressMap: {},
  });
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalActiveDays: 0,
    lastActivityDate: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [onchainXp, setOnchainXp] = useState<number | null>(null);
  const [onchainTokenAccount, setOnchainTokenAccount] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const [courses, progressMap, streakData] = await Promise.all([
          courseService.getCourses(),
          learningProgressService.getAllProgress(),
          engagementService.getStreakData(),
        ]);

        if (!isMounted) {
          return;
        }

        setModel({ courses, progressMap });
        setStreak(streakData);
      } catch {
        if (isMounted) {
          setError(labels.loadError);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [labels.loadError]);

  useEffect(() => {
    let isMounted = true;

    async function loadOnchainXp() {
      if (!connected || !publicKey) {
        if (isMounted) {
          setOnchainXp(null);
          setOnchainTokenAccount(null);
        }
        return;
      }

      try {
        const balance = await onchainService.getXpBalance(publicKey);
        if (!isMounted) {
          return;
        }

        setOnchainXp(balance.xp);
        setOnchainTokenAccount(balance.tokenAccount);
      } catch {
        if (!isMounted) {
          return;
        }

        setOnchainXp(null);
        setOnchainTokenAccount(null);
      }
    }

    void loadOnchainXp();
    return () => {
      isMounted = false;
    };
  }, [connected, publicKey]);

  const enrolledCourses = useMemo(() => {
    return model.courses.filter((course) => Boolean(model.progressMap[course.id]));
  }, [model.courses, model.progressMap]);

  const localTotalXp = useMemo(
    () => learningProgressService.calculateTotalXp(model.courses, model.progressMap),
    [model.courses, model.progressMap]
  );
  const totalXp = onchainXp ?? localTotalXp;
  const level = learningProgressService.calculateLevel(totalXp);
  const levelGoalXp = (level + 1) * (level + 1) * 100;
  const levelProgressPercent = Math.min(
    100,
    Math.round((totalXp / Math.max(levelGoalXp, 1)) * 100)
  );

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-2/5 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <p className="text-sm text-destructive">{error}</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <p className="text-sm text-muted-foreground">
          {labels.description}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">{labels.totalXp}</p>
          <p className="mt-2 text-2xl font-semibold">{totalXp}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {onchainXp !== null ? "Source: on-chain Token-2022" : "Source: local progress"}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">{labels.currentLevel}</p>
          <p className="mt-2 text-2xl font-semibold">{level}</p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">{labels.currentStreak}</p>
          <p className="mt-2 text-2xl font-semibold">
            {streak.currentStreak} {messages.sidebar.streakUnit}
          </p>
        </article>
      </div>

      {onchainTokenAccount ? (
        <article className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">XP token account</p>
          <p className="mt-1 font-mono text-xs break-all">{onchainTokenAccount}</p>
        </article>
      ) : null}

      <article className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {labels.progressToLevel} {level + 1}
          </span>
          <span>
            {totalXp} / {levelGoalXp} XP
          </span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary"
            style={{ width: `${levelProgressPercent}%` }}
          />
        </div>
      </article>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">{labels.myCourses}</h2>

        {enrolledCourses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              {labels.emptyState}
            </p>
            <Link
              className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              href="/courses"
            >
              {labels.browseCourses}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {enrolledCourses.map((course) => {
              const progress = model.progressMap[course.id] ?? null;
              const completion = learningProgressService.getCourseCompletion(course, progress);
              const nextLessonId = getNextLessonId(course, progress);

              return (
                <article
                  className="rounded-xl border border-border bg-card p-4"
                  key={course.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase">{course.track}</p>
                      <h3 className="mt-1 text-lg font-semibold">{course.title}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {completion.completedLessons}/{completion.totalLessons} {labels.lessonsCompleted}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                        href={`/courses/${course.slug}`}
                      >
                        {labels.viewCourse}
                      </Link>
                      {nextLessonId ? (
                        <Link
                          className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                          href={`/courses/${course.slug}/lessons/${nextLessonId}`}
                        >
                          {labels.continue}
                        </Link>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${completion.completionPercent}%` }}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
