"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { courseService } from "@/lib/services/course-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import type { CourseProgress } from "@/lib/types/course";

type LessonPageProps = {
  params: {
    slug: string;
    id: string;
  };
};

type RunResult = {
  status: "idle" | "pass" | "fail";
  message: string;
};

export default function LessonPage({ params }: LessonPageProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lessonBundle, setLessonBundle] = useState<
    Awaited<ReturnType<typeof courseService.getCourseLesson>> | null
  >(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [runResult, setRunResult] = useState<RunResult>({
    status: "idle",
    message: "Run tests to validate your solution.",
  });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadLesson() {
      try {
        const bundle = await courseService.getCourseLesson(params.slug, params.id);
        if (!bundle) {
          if (isMounted) {
            setError("Lesson not found.");
          }
          return;
        }

        const nextProgress = await learningProgressService.getCourseProgress(
          bundle.course.id
        );

        if (!isMounted) {
          return;
        }

        setLessonBundle(bundle);
        setProgress(nextProgress);
        setCodeInput(bundle.lesson.starterCode ?? "");
      } catch {
        if (isMounted) {
          setError("Failed to load lesson.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadLesson();

    return () => {
      isMounted = false;
    };
  }, [params.id, params.slug]);

  const isEnrolled = useMemo(() => Boolean(progress), [progress]);
  const lessonCompleted = useMemo(() => {
    if (!lessonBundle || !progress) {
      return false;
    }
    return progress.completedLessonIds.includes(lessonBundle.lesson.id);
  }, [lessonBundle, progress]);

  async function handleRunTests() {
    if (!lessonBundle) {
      return;
    }

    setRunning(true);
    setRunResult({
      status: "idle",
      message: "Running test suite...",
    });

    await new Promise((resolve) => {
      window.setTimeout(resolve, 700);
    });

    const keyword = lessonBundle.lesson.validationKeyword;
    if (!keyword) {
      setRunResult({
        status: "pass",
        message: "No strict validator configured. Looks good.",
      });
      setRunning(false);
      return;
    }

    const passed = codeInput.includes(keyword);
    setRunResult({
      status: passed ? "pass" : "fail",
      message: passed
        ? "Tests passed. You can mark this lesson as complete."
        : `Tests failed. Expected solution to include: ${keyword}`,
    });
    setRunning(false);
  }

  async function handleCompleteLesson() {
    if (!lessonBundle) {
      return;
    }

    const nextProgress = await learningProgressService.completeLesson(
      lessonBundle.course.id,
      lessonBundle.lesson.id
    );
    setProgress(nextProgress);
  }

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-2/5 animate-pulse rounded bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  if (error || !lessonBundle) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Lesson View</h1>
        <p className="text-sm text-destructive">{error ?? "Lesson not found."}</p>
      </section>
    );
  }

  const { course, lesson, previousLesson, nextLesson } = lessonBundle;

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase">{course.title}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        <p className="text-sm text-muted-foreground">
          {lesson.kind} lesson · {lesson.durationMinutes} min
        </p>
      </div>

      {!isEnrolled ? (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            You are not enrolled in this course yet. Enroll to track progress and XP.
          </p>
          <button
            className="mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
            onClick={async () => {
              const nextProgress = await learningProgressService.enrollInCourse(course.id);
              setProgress(nextProgress);
            }}
            type="button"
          >
            Enroll to Continue
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">Lesson Content</h2>
          <p className="mt-3 text-sm text-muted-foreground">{lesson.summary}</p>
          <div className="mt-4 rounded-lg border border-border bg-background/70 p-4">
            <p className="whitespace-pre-line text-sm leading-6">{lesson.content}</p>
          </div>

          {lesson.hints && lesson.hints.length > 0 ? (
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">Hints</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {lesson.hints.map((hint) => (
                  <li className="rounded-md border border-border bg-background/60 p-2" key={hint}>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">Challenge Workspace</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Edit the starter code and run tests to validate your answer.
          </p>

          <textarea
            className="mt-4 h-56 w-full rounded-lg border border-border bg-background p-3 font-mono text-sm"
            onChange={(event) => setCodeInput(event.target.value)}
            spellCheck={false}
            value={codeInput}
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              disabled={running}
              onClick={() => {
                void handleRunTests();
              }}
              type="button"
            >
              {running ? "Running..." : "Run Tests"}
            </button>

            <button
              className="rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              onClick={() => {
                void handleCompleteLesson();
              }}
              type="button"
            >
              {lessonCompleted ? "Completed" : "Mark Complete"}
            </button>
          </div>

          <div className="mt-4 rounded-lg border border-border bg-background/70 p-3 text-xs">
            <p
              className={
                runResult.status === "pass"
                  ? "text-primary"
                  : runResult.status === "fail"
                    ? "text-destructive"
                    : "text-muted-foreground"
              }
            >
              {runResult.message}
            </p>
          </div>
        </article>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {previousLesson ? (
            <Link
              className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              href={`/courses/${course.slug}/lessons/${previousLesson.id}`}
            >
              Previous Lesson
            </Link>
          ) : null}
          {nextLesson ? (
            <Link
              className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              href={`/courses/${course.slug}/lessons/${nextLesson.id}`}
            >
              Next Lesson
            </Link>
          ) : null}
        </div>

        <Link
          className="rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          href={`/courses/${course.slug}`}
        >
          Back to Course
        </Link>
      </div>
    </section>
  );
}
