import Link from "next/link";
import type { Course } from "@/lib/types/course";

type CourseCardProps = {
  course: Course;
  completionPercent: number;
  completedLessons: number;
  totalLessons: number;
};

export function CourseCard({
  course,
  completionPercent,
  completedLessons,
  totalLessons,
}: CourseCardProps) {
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground uppercase">{course.track}</p>
          <h3 className="mt-1 text-lg font-semibold">{course.title}</h3>
        </div>
        <span className="rounded-md border border-border bg-secondary px-2 py-1 text-xs text-secondary-foreground">
          {course.difficulty}
        </span>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{course.description}</p>

      <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
        <div>
          <p>Duration</p>
          <p className="mt-1 font-medium text-foreground">{course.durationHours}h</p>
        </div>
        <div>
          <p>XP</p>
          <p className="mt-1 font-medium text-foreground">{course.xpTotal}</p>
        </div>
        <div>
          <p>Certificate</p>
          <p className="mt-1 font-medium text-foreground">
            {course.hasCertificate ? "Yes" : "No"}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Progress {completedLessons}/{totalLessons}
          </span>
          <span>{completionPercent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <Link
          className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          href={`/courses/${course.slug}`}
        >
          Open Course
        </Link>
        <Link
          className="rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-muted"
          href={`/courses/${course.slug}/lessons/${course.modules[0]?.lessons[0]?.id ?? ""}`}
        >
          Continue
        </Link>
      </div>
    </article>
  );
}
