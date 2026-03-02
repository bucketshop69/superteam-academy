import { MOCK_COURSES } from "@/lib/mock/courses";
import type { Course, CourseLesson } from "@/lib/types/course";

function flattenLessons(course: Course): CourseLesson[] {
  return course.modules.flatMap((module) => module.lessons);
}

async function getCourseBySlug(slug: string): Promise<Course | null> {
  return MOCK_COURSES.find((course) => course.slug === slug) ?? null;
}

export const courseService = {
  async getCourses(): Promise<Course[]> {
    return MOCK_COURSES;
  },

  getCourseBySlug,

  async getCourseById(courseId: string): Promise<Course | null> {
    return MOCK_COURSES.find((course) => course.id === courseId) ?? null;
  },

  async getCourseLesson(slug: string, lessonId: string) {
    const course = await getCourseBySlug(slug);
    if (!course) {
      return null;
    }

    const lessons = flattenLessons(course);
    const lessonIndex = lessons.findIndex((lesson) => lesson.id === lessonId);
    if (lessonIndex < 0) {
      return null;
    }

    return {
      course,
      lesson: lessons[lessonIndex],
      lessonIndex,
      lessons,
      previousLesson: lessonIndex > 0 ? lessons[lessonIndex - 1] : null,
      nextLesson:
        lessonIndex < lessons.length - 1 ? lessons[lessonIndex + 1] : null,
    };
  },
};
