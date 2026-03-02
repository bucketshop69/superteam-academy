"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/i18n/i18n-provider";
import { courseService } from "@/lib/services/course-service";
import { engagementService } from "@/lib/services/engagement-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import { userSettingsService } from "@/lib/services/user-settings-service";
import type { StreakData } from "@/lib/types/engagement";
import type { Course, CourseProgress } from "@/lib/types/course";
import type { UserSettings } from "@/lib/types/user-settings";

type ProfileModel = {
  courses: Course[];
  progressMap: Record<string, CourseProgress>;
  settings: UserSettings;
  streak: StreakData;
};

function totalLessons(course: Course) {
  return course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
}

export default function ProfilePage() {
  const { messages } = useI18n();
  const labels = messages.phase2.profile;
  const [model, setModel] = useState<ProfileModel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      const [courses, progressMap, settings, streak] = await Promise.all([
        courseService.getCourses(),
        learningProgressService.getAllProgress(),
        userSettingsService.getSettings(),
        engagementService.getStreakData(),
      ]);

      if (!isMounted) {
        return;
      }

      setModel({ courses, progressMap, settings, streak });
      setLoading(false);
    }

    void loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const completedCourses = useMemo(() => {
    if (!model) {
      return [];
    }

    return model.courses.filter((course) => {
      const progress = model.progressMap[course.id];
      if (!progress) {
        return false;
      }

      return progress.completedLessonIds.length >= totalLessons(course);
    });
  }, [model]);

  const credentials = useMemo(() => {
    const tracks = new Set(completedCourses.map((course) => course.track));
    return Array.from(tracks);
  }, [completedCourses]);

  const totalXp = useMemo(() => {
    if (!model) {
      return 0;
    }
    return learningProgressService.calculateTotalXp(model.courses, model.progressMap);
  }, [model]);

  const level = learningProgressService.calculateLevel(totalXp);

  if (loading || !model) {
    return (
      <section className="space-y-4">
        <div className="h-10 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-card" />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase">{labels.title}</p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {model.settings.displayName}
            </h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              {model.settings.bio || labels.subtitle}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
            @{model.settings.username}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.totalXp}</p>
            <p className="mt-1 text-sm font-semibold">{totalXp}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.currentLevel}</p>
            <p className="mt-1 text-sm font-semibold">{level}</p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{messages.phase2.dashboard.currentStreak}</p>
            <p className="mt-1 text-sm font-semibold">
              {model.streak.currentStreak} {messages.sidebar.streakUnit}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="text-xs text-muted-foreground">{labels.visibility}</p>
            <p className="mt-1 text-sm font-semibold">{model.settings.visibility}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.credentials}</h2>
          {credentials.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">{labels.noCompletions}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {credentials.map((track) => (
                <li
                  className="rounded-md border border-border bg-background/60 px-3 py-2 text-sm"
                  key={track}
                >
                  {track} Credential NFT
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-xl font-semibold">{labels.achievements}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              First Enrollment
            </li>
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              100 XP Club
            </li>
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              7 Day Streak
            </li>
            <li className="rounded-md border border-border bg-background/60 px-3 py-2">
              Challenge Solver
            </li>
          </ul>
        </article>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">{labels.completedCourses}</h2>
        {completedCourses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            {labels.noCompletions}
          </p>
        ) : (
          <div className="space-y-2">
            {completedCourses.map((course) => (
              <div
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
                key={course.id}
              >
                <div>
                  <p className="font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">{course.track}</p>
                </div>
                <Link
                  className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
                  href={`/courses/${course.slug}`}
                >
                  {messages.phase2.dashboard.viewCourse}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
