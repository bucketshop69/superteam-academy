"use client";

import { useEffect, useMemo, useState } from "react";
import { CourseCard } from "@/components/course/course-card";
import { useI18n } from "@/i18n/i18n-provider";
import { courseService } from "@/lib/services/course-service";
import { learningProgressService } from "@/lib/services/learning-progress-service";
import type { Course, CourseDifficulty, CourseProgress } from "@/lib/types/course";

type SortOption = "relevance" | "xp" | "duration";

const ALL_VALUE = "all";

export default function CoursesPage() {
  const { messages } = useI18n();
  const labels = messages.phase2.courses;
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, CourseProgress>>({});
  const [query, setQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<
    CourseDifficulty | typeof ALL_VALUE
  >(ALL_VALUE);
  const [trackFilter, setTrackFilter] = useState<string>(ALL_VALUE);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCatalog() {
      try {
        const [nextCourses, nextProgress] = await Promise.all([
          courseService.getCourses(),
          learningProgressService.getAllProgress(),
        ]);

        if (!isMounted) {
          return;
        }

        setCourses(nextCourses);
        setProgressMap(nextProgress);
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

    void loadCatalog();

    return () => {
      isMounted = false;
    };
  }, [labels.loadError]);

  const tracks = useMemo(() => {
    const values = new Set(courses.map((course) => course.track));
    return Array.from(values).sort();
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const byFilter = courses.filter((course) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        course.title.toLowerCase().includes(normalizedQuery) ||
        course.description.toLowerCase().includes(normalizedQuery) ||
        course.track.toLowerCase().includes(normalizedQuery);

      const matchesDifficulty =
        difficultyFilter === ALL_VALUE || course.difficulty === difficultyFilter;

      const matchesTrack = trackFilter === ALL_VALUE || course.track === trackFilter;

      return matchesQuery && matchesDifficulty && matchesTrack;
    });

    const bySort = [...byFilter];
    if (sortBy === "xp") {
      bySort.sort((a, b) => b.xpTotal - a.xpTotal);
    } else if (sortBy === "duration") {
      bySort.sort((a, b) => a.durationHours - b.durationHours);
    } else {
      bySort.sort((a, b) => a.title.localeCompare(b.title));
    }

    return bySort;
  }, [courses, difficultyFilter, query, sortBy, trackFilter]);

  if (loading) {
    return (
      <section className="space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight">{labels.title}</h1>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              className="h-64 animate-pulse rounded-xl border border-border bg-card"
              key={index}
            />
          ))}
        </div>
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
        <p className="max-w-3xl text-sm text-muted-foreground">
          {labels.description}
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-4">
        <input
          className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          onChange={(event) => setQuery(event.target.value)}
          placeholder={labels.searchPlaceholder}
          value={query}
        />

        <select
          className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          onChange={(event) =>
            setDifficultyFilter(event.target.value as CourseDifficulty | typeof ALL_VALUE)
          }
          value={difficultyFilter}
        >
          <option value={ALL_VALUE}>{labels.allLevels}</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          onChange={(event) => setTrackFilter(event.target.value)}
          value={trackFilter}
        >
          <option value={ALL_VALUE}>{labels.allTracks}</option>
          {tracks.map((track) => (
            <option key={track} value={track}>
              {track}
            </option>
          ))}
        </select>

        <select
          className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          onChange={(event) => setSortBy(event.target.value as SortOption)}
          value={sortBy}
        >
          <option value="relevance">{labels.sortRelevance}</option>
          <option value="xp">{labels.sortHighestXp}</option>
          <option value="duration">{labels.sortShortestDuration}</option>
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {labels.emptyState}
          </p>
          <button
            className="mt-4 rounded-md border border-border bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
            onClick={() => {
              setQuery("");
              setDifficultyFilter(ALL_VALUE);
              setTrackFilter(ALL_VALUE);
              setSortBy("relevance");
            }}
            type="button"
          >
            {labels.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => {
            const progress = progressMap[course.id] ?? null;
            const completion = learningProgressService.getCourseCompletion(course, progress);
            return (
              <CourseCard
                completedLessons={completion.completedLessons}
                completionPercent={completion.completionPercent}
                course={course}
                key={course.id}
                totalLessons={completion.totalLessons}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
