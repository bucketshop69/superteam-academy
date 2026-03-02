"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { contentService } from "@/lib/services/content-service";
import { engagementService } from "@/lib/services/engagement-service";
import { courseService } from "@/lib/services/course-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import type { Course, CourseLesson, CourseProgress } from "@/lib/types/course";

type CourseDetailPageProps = {
  params: {
    slug: string;
  };
};

function flattenLessons(course: Course): CourseLesson[] {
  return course.modules.flatMap((module) => module.lessons);
}

export default function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { messages } = useI18n();
  const labels = messages.phase2.courseDetail;
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      try {
        const nextCourse = await courseService.getCourseBySlug(params.slug);
        const courseContent = await contentService.getCourseContent(params.slug);
        if (!nextCourse) {
          if (isMounted) {
            setError(labels.notFound);
          }
          return;
        }

        const nextProgress = await learningProgressService.getCourseProgress(nextCourse.id);
        if (!isMounted) {
          return;
        }

        setCourse(
          courseContent
            ? { ...nextCourse, ...courseContent, modules: courseContent.modules }
            : nextCourse
        );
        setProgress(nextProgress);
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

    void loadPage();

    return () => {
      isMounted = false;
    };
  }, [labels.loadError, labels.notFound, params.slug]);

  const allLessons = useMemo(
    () => (course ? flattenLessons(course) : []),
    [course]
  );

  const completion = useMemo(() => {
    if (!course) {
      return { completedLessons: 0, totalLessons: 0, completionPercent: 0 };
    }
    return learningProgressService.getCourseCompletion(course, progress);
  }, [course, progress]);

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-20 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  if (error || !course) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <p className="text-sm text-destructive">{error ?? labels.notFound}</p>
      </section>
    );
  }

  const firstLessonId = allLessons[0]?.id;
  const isEnrolled = Boolean(progress);

  return (
    <section className="space-y-7">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase">{course.track}</p>
            <h1 className="text-3xl font-semibold tracking-tight">{course.title}</h1>
            <p className="max-w-3xl text-sm text-muted-foreground">{course.description}</p>
          </div>
          <span className="rounded-md border border-border bg-secondary px-3 py-1 text-xs text-secondary-foreground">
            {course.difficulty}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.duration}</p>
            <p className="mt-1 text-sm font-semibold">{course.durationHours}h</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.lessons}</p>
            <p className="mt-1 text-sm font-semibold">{completion.totalLessons}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.xpReward}</p>
            <p className="mt-1 text-sm font-semibold">{course.xpTotal}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.instructor}</p>
            <p className="mt-1 text-sm font-semibold">{course.instructor}</p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {labels.progress} {completion.completedLessons}/{completion.totalLessons}
            </span>
            <span>{completion.completionPercent}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted">
            <div
              className="h-2 rounded-full bg-primary"
              style={{ width: `${completion.completionPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {isEnrolled ? (
            <span className="rounded-md border border-border bg-muted px-3 py-2 text-xs font-semibold text-foreground">
              {labels.enrolled}
            </span>
          ) : (
            <button
              className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              onClick={async () => {
                const next = await learningProgressService.enrollInCourse(course.id);
                await engagementService.recordDailyActivity();
                setProgress(next);
              }}
              type="button"
            >
              {labels.enroll}
            </button>
          )}

          {firstLessonId ? (
            <Link
              className="rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              href={`/courses/${course.slug}/lessons/${firstLessonId}`}
            >
              {labels.startFirstLesson}
            </Link>
          ) : null}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{labels.modules}</h2>
        <div className="space-y-3">
          {course.modules.map((module) => (
            <article className="rounded-xl border border-border bg-card p-5" key={module.id}>
              <h3 className="text-lg font-semibold">{module.title}</h3>
              <ul className="mt-3 space-y-2">
                {module.lessons.map((lesson) => {
                  const completed =
                    progress?.completedLessonIds.includes(lesson.id) ?? false;
                  return (
                    <li
                      className="flex items-center justify-between rounded-md border border-border bg-background/50 px-3 py-2"
                      key={lesson.id}
                    >
                      <div>
                        <p className="text-sm font-medium">{lesson.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {lesson.kind} · {lesson.durationMinutes} {labels.minuteLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {completed ? (
                          <span className="rounded bg-primary/20 px-2 py-1 text-[11px] font-semibold text-primary">
                            {labels.completed}
                          </span>
                        ) : null}
                        <Link
                          className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                          href={`/courses/${course.slug}/lessons/${lesson.id}`}
                        >
                          {labels.openLesson}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
