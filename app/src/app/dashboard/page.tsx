"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { courseService } from "@/lib/services/course-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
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
  const [model, setModel] = useState<DashboardModel>({
    courses: [],
    progressMap: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const [courses, progressMap] = await Promise.all([
          courseService.getCourses(),
          learningProgressService.getAllProgress(),
        ]);

        if (!isMounted) {
          return;
        }

        setModel({ courses, progressMap });
      } catch {
        if (isMounted) {
          setError("Failed to load dashboard.");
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
  }, []);

  const enrolledCourses = useMemo(() => {
    return model.courses.filter((course) => Boolean(model.progressMap[course.id]));
  }, [model.courses, model.progressMap]);

  const totalXp = useMemo(
    () => learningProgressService.calculateTotalXp(model.courses, model.progressMap),
    [model.courses, model.progressMap]
  );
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
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-destructive">{error}</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Track XP, level progression, and continue your enrolled courses.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">Total XP</p>
          <p className="mt-2 text-2xl font-semibold">{totalXp}</p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">Current Level</p>
          <p className="mt-2 text-2xl font-semibold">{level}</p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground uppercase">Current Streak</p>
          <p className="mt-2 text-2xl font-semibold">7 days</p>
        </article>
      </div>

      <article className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress to Level {level + 1}</span>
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
        <h2 className="text-2xl font-semibold tracking-tight">My Courses</h2>

        {enrolledCourses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">
              You are not enrolled in any course yet.
            </p>
            <Link
              className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              href="/courses"
            >
              Browse Courses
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
                        {completion.completedLessons}/{completion.totalLessons} lessons completed
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                        href={`/courses/${course.slug}`}
                      >
                        View Course
                      </Link>
                      {nextLessonId ? (
                        <Link
                          className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
                          href={`/courses/${course.slug}/lessons/${nextLessonId}`}
                        >
                          Continue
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
