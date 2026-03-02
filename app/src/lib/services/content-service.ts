import { courseService } from "@/lib/services/course-service";

export const contentService = {
  async getCourseContent(slug: string) {
    const course = await courseService.getCourseBySlug(slug);
    if (!course) {
      return null;
    }

    return {
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      track: course.track,
      difficulty: course.difficulty,
      durationHours: course.durationHours,
      xpTotal: course.xpTotal,
      modules: course.modules,
    };
  },

  async getLessonContent(slug: string, lessonId: string) {
    const bundle = await courseService.getCourseLesson(slug, lessonId);
    if (!bundle) {
      return null;
    }

    return {
      summary: bundle.lesson.summary,
      content: bundle.lesson.content,
      hints: bundle.lesson.hints ?? [],
      starterCode: bundle.lesson.starterCode ?? "",
      testCases: bundle.lesson.testCases ?? [],
    };
  },
};
