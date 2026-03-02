import type { Course, CourseProgress } from "@/lib/types/course";

const STORAGE_KEY = "academy.progress.v1";

type ProgressMap = Record<string, CourseProgress>;

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readProgressMap(): ProgressMap {
  if (!canUseStorage()) {
    return {};
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed ?? {};
  } catch {
    return {};
  }
}

function writeProgressMap(progressMap: ProgressMap) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progressMap));
}

function getCourseLessons(course: Course) {
  return course.modules.flatMap((module) => module.lessons);
}

export const learningProgressService = {
  async getAllProgress(): Promise<ProgressMap> {
    return readProgressMap();
  },

  async getCourseProgress(courseId: string): Promise<CourseProgress | null> {
    const progressMap = readProgressMap();
    return progressMap[courseId] ?? null;
  },

  async enrollInCourse(courseId: string): Promise<CourseProgress> {
    const progressMap = readProgressMap();
    const existing = progressMap[courseId];

    if (existing) {
      return existing;
    }

    const next: CourseProgress = {
      courseId,
      enrolledAt: new Date().toISOString(),
      completedLessonIds: [],
    };

    progressMap[courseId] = next;
    writeProgressMap(progressMap);
    return next;
  },

  async completeLesson(
    courseId: string,
    lessonId: string
  ): Promise<CourseProgress> {
    const progressMap = readProgressMap();
    const current = progressMap[courseId] ?? {
      courseId,
      enrolledAt: new Date().toISOString(),
      completedLessonIds: [],
    };

    if (!current.completedLessonIds.includes(lessonId)) {
      current.completedLessonIds.push(lessonId);
    }

    progressMap[courseId] = current;
    writeProgressMap(progressMap);
    return current;
  },

  getCourseCompletion(course: Course, progress: CourseProgress | null) {
    const totalLessons = getCourseLessons(course).length;
    const completedLessons = progress?.completedLessonIds.length ?? 0;
    const completionPercent =
      totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

    return {
      completedLessons,
      totalLessons,
      completionPercent,
    };
  },

  calculateTotalXp(courses: Course[], progressMap: ProgressMap) {
    return courses.reduce((totalXp, course) => {
      const progress = progressMap[course.id];
      if (!progress) {
        return totalXp;
      }

      const lessons = getCourseLessons(course);
      const lessonXp = lessons.length === 0 ? 0 : course.xpTotal / lessons.length;
      return totalXp + Math.floor(progress.completedLessonIds.length * lessonXp);
    }, 0);
  },

  calculateLevel(totalXp: number) {
    return Math.floor(Math.sqrt(totalXp / 100));
  },
};
