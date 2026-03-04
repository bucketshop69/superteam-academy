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
import type { LessonTestCase } from "@/lib/types/course";
import type { Course, CourseProgress } from "@/lib/types/course";

type LessonPageProps = {
  params: Promise<{
    slug: string;
    id: string;
  }>;
};

type TestResult = {
  testCaseId: string;
  passed: boolean;
  message: string;
};

type RunResult = {
  status: "idle" | "pass" | "fail";
  message: string;
  testResults: TestResult[];
};

function evaluateTestCase(code: string, testCase: LessonTestCase): TestResult {
  const passed =
    testCase.mode === "includes"
      ? code.includes(testCase.expected)
      : !code.includes(testCase.expected);

  return {
    testCaseId: testCase.id,
    passed,
    message: testCase.description,
  };
}

export default function LessonPage({ params }: LessonPageProps) {
  const { slug, id } = use(params);
  const { connection } = useConnection();
  const { connected, publicKey, sendTransaction } = useWallet();
  const auth = useAuth();
  const { messages } = useI18n();
  const labels = messages.phase2.lesson;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lessonBundle, setLessonBundle] = useState<
    Awaited<ReturnType<typeof courseService.getCourseLesson>> | null
  >(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [runResult, setRunResult] = useState<RunResult>({
    status: "idle",
    message: labels.runIdle,
    testResults: [],
  });
  const [running, setRunning] = useState(false);
  const [enrollFeedback, setEnrollFeedback] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [completeFeedback, setCompleteFeedback] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLesson() {
      try {
        const bundle = await courseService.getCourseLesson(slug, id);
        const lessonContent = await contentService.getLessonContent(slug, id);
        if (!bundle) {
          if (isMounted) {
            setError(labels.notFound);
          }
          return;
        }

        const nextProgress = await learningProgressService.getCourseProgress(
          bundle.course.id
        );

        if (!isMounted) {
          return;
        }

        const nextBundle = lessonContent
          ? {
              ...bundle,
              lesson: {
                ...bundle.lesson,
                summary: lessonContent.summary,
                content: lessonContent.content,
                hints: lessonContent.hints,
                starterCode: lessonContent.starterCode,
                testCases: lessonContent.testCases,
              },
            }
          : bundle;

        setLessonBundle(nextBundle);
        setProgress(nextProgress);
        setCodeInput(nextBundle.lesson.starterCode ?? "");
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

    void loadLesson();

    return () => {
      isMounted = false;
    };
  }, [labels.loadError, labels.notFound, id, slug]);

  const isEnrolled = useMemo(() => Boolean(progress), [progress]);
  const lessonCompleted = useMemo(() => {
    if (!lessonBundle || !progress) {
      return false;
    }
    return progress.completedLessonIds.includes(lessonBundle.lesson.id);
  }, [lessonBundle, progress]);

  const canCompleteLesson = useMemo(() => {
    if (!lessonBundle) {
      return false;
    }

    if (lessonBundle.lesson.kind === "content") {
      return true;
    }

    return runResult.status === "pass";
  }, [lessonBundle, runResult.status]);

  async function handleRunTests() {
    if (!lessonBundle) {
      return;
    }

    setRunning(true);
    setRunResult({
      status: "idle",
      message: labels.runInProgress,
      testResults: [],
    });

    await new Promise((resolve) => {
      window.setTimeout(resolve, 700);
    });

    const testCases = lessonBundle.lesson.testCases ?? [];
    if (testCases.length === 0) {
      const keyword = lessonBundle.lesson.validationKeyword;
      if (!keyword) {
        setRunResult({
          status: "pass",
          message: labels.noValidator,
          testResults: [],
        });
        setRunning(false);
        return;
      }

      const passed = codeInput.includes(keyword);
      setRunResult({
        status: passed ? "pass" : "fail",
        message: passed
          ? labels.runPass
          : `${labels.runFailPrefix} ${keyword}`,
        testResults: [
          {
            testCaseId: "legacy",
            passed,
            message: passed ? labels.runPass : `${labels.runFailPrefix} ${keyword}`,
          },
        ],
      });
      setRunning(false);
      return;
    }

    const results = testCases.map((testCase) => evaluateTestCase(codeInput, testCase));
    const allPassed = results.every((result) => result.passed);
    setRunResult({
      status: allPassed ? "pass" : "fail",
      message: allPassed ? labels.runPass : labels.runFailPrefix,
      testResults: results,
    });
    setRunning(false);
  }

  async function handleCompleteLesson() {
    if (!lessonBundle) {
      return;
    }

    if (!canCompleteLesson) {
      setRunResult((current) => ({
        ...current,
        status: "fail",
        message: labels.lockedByTests,
      }));
      return;
    }

    const validation = await backendValidationService.completeLesson({
      wallet: publicKey?.toBase58() ?? auth.walletAddress ?? null,
      courseId: lessonBundle.course.id,
      lessonId: lessonBundle.lesson.id,
      challengeResult:
        lessonBundle.lesson.kind === "challenge" ? runResult.status : "pass",
    });

    if (!validation.approved) {
      setCompleteFeedback(validation.reason ?? "Lesson completion was not approved by backend.");
      return;
    }

    const nextProgress = await learningProgressService.completeLesson(
      lessonBundle.course.id,
      lessonBundle.lesson.id
    );
    await engagementService.recordDailyActivity();
    setProgress(nextProgress);
    setCompleteFeedback(
      validation.mode === "remote"
        ? "Completion validated by backend co-signature service."
        : "Completion validated by local fallback service."
    );
  }

  async function handleEnrollCourse(courseData: Course) {
    setEnrolling(true);
    setEnrollFeedback(null);
    try {
      const onchainCourseId = onchainEnrollmentService.resolveOnchainCourseId(courseData);

      if (connected && publicKey && onchainCourseId) {
        const result = await onchainEnrollmentService.enroll({
          connection,
          courseId: onchainCourseId,
          learner: publicKey,
          sendTransaction,
        });
        setEnrollFeedback(`On-chain enrollment confirmed. Tx: ${result.signature}`);
      } else if (connected && publicKey && !onchainCourseId) {
        setEnrollFeedback(
          "On-chain enrollment mapping is missing. Set NEXT_PUBLIC_ONCHAIN_COURSE_MAP."
        );
      } else {
        setEnrollFeedback("Wallet not connected. Enrolled in local preview mode.");
      }

      const nextProgress = await learningProgressService.enrollInCourse(courseData.id);
      await engagementService.recordDailyActivity();
      setProgress(nextProgress);
    } catch (enrollError) {
      const message = enrollError instanceof Error ? enrollError.message : "Enrollment failed";
      setEnrollFeedback(`On-chain enrollment failed: ${message}. Local enrollment applied.`);
      const nextProgress = await learningProgressService.enrollInCourse(courseData.id);
      await engagementService.recordDailyActivity();
      setProgress(nextProgress);
    } finally {
      setEnrolling(false);
    }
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
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <p className="text-sm text-destructive">{error ?? labels.notFound}</p>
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
          {lesson.kind} {labels.lessonMeta} · {lesson.durationMinutes} min
        </p>
      </div>

      {!isEnrolled ? (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">{labels.notEnrolled}</p>
          <button
            className="mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
            disabled={enrolling}
            onClick={() => {
              void handleEnrollCourse(course);
            }}
            type="button"
          >
            {enrolling ? "Enrolling..." : labels.enrollToContinue}
          </button>
          {enrollFeedback ? (
            <p className="mt-2 text-xs text-muted-foreground">{enrollFeedback}</p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.contentTitle}</h2>
          <p className="mt-3 text-sm text-muted-foreground">{lesson.summary}</p>
          <div className="mt-4 rounded-lg border border-border bg-background/70 p-4">
            <p className="whitespace-pre-line text-sm leading-6">{lesson.content}</p>
          </div>

          {lesson.hints && lesson.hints.length > 0 ? (
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold">{labels.hintsTitle}</h3>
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
          <h2 className="text-xl font-semibold">{labels.workspaceTitle}</h2>
          <p className="mt-3 text-sm text-muted-foreground">{labels.workspaceDescription}</p>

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
              {running ? labels.runningTests : labels.runTests}
            </button>

            <button
              className="rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              onClick={() => {
                void handleCompleteLesson();
              }}
              type="button"
            >
              {lessonCompleted ? labels.completed : labels.markComplete}
            </button>

            <button
              className="rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              onClick={() => {
                setCodeInput(lesson.starterCode ?? "");
                setRunResult({
                  status: "idle",
                  message: labels.runIdle,
                  testResults: [],
                });
              }}
              type="button"
            >
              {labels.resetCode}
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-border bg-background/70 p-3 text-xs">
              <p className="mb-1 font-semibold text-foreground">{labels.output}</p>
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

            {lesson.testCases && lesson.testCases.length > 0 ? (
              <div className="rounded-lg border border-border bg-background/70 p-3 text-xs">
                <p className="mb-2 font-semibold text-foreground">{labels.testCases}</p>
                <ul className="space-y-2">
                  {lesson.testCases.map((testCase) => {
                    const result = runResult.testResults.find(
                      (item) => item.testCaseId === testCase.id
                    );
                    const stateClass = !result
                      ? "text-muted-foreground"
                      : result.passed
                        ? "text-primary"
                        : "text-destructive";
                    return (
                      <li
                        className="rounded border border-border bg-background px-2 py-1.5"
                        key={testCase.id}
                      >
                        <p className={`font-medium ${stateClass}`}>{testCase.title}</p>
                        <p className="mt-1 text-muted-foreground">{testCase.description}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>

          {completeFeedback ? (
            <p className="mt-3 text-xs text-muted-foreground">{completeFeedback}</p>
          ) : null}
        </article>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {previousLesson ? (
            <Link
              className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              href={`/courses/${course.slug}/lessons/${previousLesson.id}`}
            >
              {labels.previousLesson}
            </Link>
          ) : null}
          {nextLesson ? (
            <Link
              className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
              href={`/courses/${course.slug}/lessons/${nextLesson.id}`}
            >
              {labels.nextLesson}
            </Link>
          ) : null}
        </div>

        <Link
          className="rounded-md border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          href={`/courses/${course.slug}`}
        >
          {labels.backToCourse}
        </Link>
      </div>
    </section>
  );
}
