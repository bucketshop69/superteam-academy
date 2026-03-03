export type CourseDifficulty = "Beginner" | "Intermediate" | "Advanced";

export type LessonKind = "content" | "challenge";

export type LessonTestCase = {
  id: string;
  title: string;
  description: string;
  mode: "includes" | "excludes";
  expected: string;
};

export type CourseLesson = {
  id: string;
  title: string;
  kind: LessonKind;
  durationMinutes: number;
  summary: string;
  content: string;
  starterCode?: string;
  validationKeyword?: string;
  testCases?: LessonTestCase[];
  hints?: string[];
};

export type CourseModule = {
  id: string;
  title: string;
  lessons: CourseLesson[];
};

export type Course = {
  id: string;
  slug: string;
  onchainCourseId?: string;
  title: string;
  description: string;
  track: string;
  difficulty: CourseDifficulty;
  durationHours: number;
  xpTotal: number;
  hasCertificate: boolean;
  instructor: string;
  modules: CourseModule[];
};

export type CourseProgress = {
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
};
