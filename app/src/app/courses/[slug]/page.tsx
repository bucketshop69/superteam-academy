"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useI18n } from "@/i18n/i18n-provider";
import { backendValidationService } from "@/lib/services/backend-validation-service";
import { contentService } from "@/lib/services/content-service";
import { engagementService } from "@/lib/services/engagement-service";
import { courseService } from "@/lib/services/course-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import { onchainEnrollmentService } from "@/lib/services/onchain-enrollment-service";
import type { Course, CourseLesson, CourseProgress } from "@/lib/types/course";

type CourseDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function flattenLessons(course: Course): CourseLesson[] {
  return course.modules.flatMap((module) => module.lessons);
}

export default function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = use(params);
  const { connection } = useConnection();
  const { connected, publicKey, sendTransaction } = useWallet();
  const auth = useAuth();
  const { messages } = useI18n();
  const labels = messages.phase2.courseDetail;
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrollFeedback, setEnrollFeedback] = useState<string | null>(null);
  const [enrollTxUrl, setEnrollTxUrl] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [finalizeFeedback, setFinalizeFeedback] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      try {
        const nextCourse = await courseService.getCourseBySlug(slug);
        const courseContent = await contentService.getCourseContent(slug);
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
  }, [labels.loadError, labels.notFound, slug]);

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
  async function handleEnroll() {
    if (!course) {
      return;
    }

    setEnrolling(true);
    setEnrollFeedback(null);
    setEnrollTxUrl(null);
    try {
      const onchainCourseId = onchainEnrollmentService.resolveOnchainCourseId(course);
      if (connected && publicKey && onchainCourseId) {
        const result = await onchainEnrollmentService.enroll({
          connection,
          courseId: onchainCourseId,
          learner: publicKey,
          sendTransaction,
        });
        setEnrollFeedback(`On-chain enrollment confirmed for "${result.courseId}".`);
        setEnrollTxUrl(result.explorerUrl);
      } else if (connected && publicKey && !onchainCourseId) {
        setEnrollFeedback(
          "On-chain enrollment mapping is missing for this course. Set NEXT_PUBLIC_ONCHAIN_COURSE_MAP."
        );
      } else {
        setEnrollFeedback("Wallet not connected. Enrolled in local preview mode.");
      }

      const next = await learningProgressService.enrollInCourse(course.id);
      await engagementService.recordDailyActivity();
      setProgress(next);
    } catch (enrollError) {
      const message = enrollError instanceof Error ? enrollError.message : "Enrollment failed";
      setEnrollFeedback(`On-chain enrollment failed: ${message}. Local enrollment still applied.`);
      const next = await learningProgressService.enrollInCourse(course.id);
      await engagementService.recordDailyActivity();
      setProgress(next);
    } finally {
      setEnrolling(false);
    }
  }

  async function handleFinalizeCourse() {
    if (!course) {
      return;
    }

    setFinalizing(true);
    setFinalizeFeedback(null);
    try {
      const result = await backendValidationService.finalizeCourse({
        wallet: publicKey?.toBase58() ?? auth.walletAddress ?? null,
        courseId: course.id,
        completionPercent: completion.completionPercent,
      });

      if (!result.approved) {
        setFinalizeFeedback(result.reason ?? "Course finalization was not approved.");
        return;
      }

      setFinalizeFeedback(
        result.mode === "remote"
          ? "Course finalization approved by backend signer service."
          : "Course finalization approved in local fallback mode."
      );
    } catch (finalizeError) {
      const message = finalizeError instanceof Error ? finalizeError.message : "Finalize failed";
      setFinalizeFeedback(message);
    } finally {
      setFinalizing(false);
    }
  }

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
              disabled={enrolling}
              onClick={() => {
                void handleEnroll();
              }}
              type="button"
            >
              {enrolling ? "Enrolling..." : labels.enroll}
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

        {enrollFeedback ? (
          <div className="mt-3 rounded-md border border-border bg-background/70 p-3 text-xs text-muted-foreground">
            <p>{enrollFeedback}</p>
            {enrollTxUrl ? (
              <a
                className="mt-2 inline-flex text-primary hover:underline"
                href={enrollTxUrl}
                rel="noreferrer"
                target="_blank"
              >
                View enrollment transaction
              </a>
            ) : null}
          </div>
        ) : null}

        {isEnrolled && completion.completionPercent === 100 ? (
          <div className="mt-4 rounded-md border border-border bg-background/70 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                disabled={finalizing}
                onClick={() => {
                  void handleFinalizeCourse();
                }}
                type="button"
              >
                {finalizing ? "Finalizing..." : "Finalize Course (Backend Validation)"}
              </button>
            </div>
            {finalizeFeedback ? (
              <p className="mt-2 text-xs text-muted-foreground">{finalizeFeedback}</p>
            ) : null}
          </div>
        ) : null}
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
