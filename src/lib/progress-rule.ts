// The one rule for "how far through a course" used everywhere on the site
// (student dashboard, My Progress, teen pages, parent view, weekly email and the
// admin Learning Progress page). The mobile app has a copy in its src/lib/progress-rule.ts: keep both the same.
//
// Per module:
//   - done (all lessons read + its quiz passed)   → 1
//   - all lessons read, quiz not passed yet       → 0.85
//   - part-way through the lessons                → lessons read ÷ lessons × 0.85
// Course % = average over all its modules. It only reaches 100% when every
// module is done (the same "done" rule the certificates use), so a course can
// sit at 99% until the last quiz is passed.

export const LESSONS_SHARE = 0.85;

export type ModuleRow = {
  lessons_completed: boolean | null;
  assessments_completed: boolean | null;
  current_lesson_index?: number | null;
};

/** Score (0..1) and lessons read for one module, given how many lessons it has. */
export function scoreModule(row: ModuleRow, lessonsInModule: number) {
  const done = !!row.lessons_completed && !!row.assessments_completed;
  const read = row.lessons_completed ? lessonsInModule : Math.min(Math.max(row.current_lesson_index ?? 0, 0), lessonsInModule);
  const score = done ? 1 : row.lessons_completed ? LESSONS_SHARE : lessonsInModule > 0 ? (read / lessonsInModule) * LESSONS_SHARE : 0;
  return { done, read, score };
}

/** Course percentage from the summed module scores. */
export function coursePct(scoreSum: number, doneModules: number, totalModules: number) {
  if (totalModules <= 0) return 0;
  if (doneModules >= totalModules) return 100;
  return Math.min(99, Math.round((scoreSum / totalModules) * 100));
}

/** Prep and Business are bought as one package (a profile flag), not per course. */
export function bundleCovers(courseType: string | null, flags: { prep_paid?: boolean | null; business_paid?: boolean | null } | null) {
  const t = String(courseType ?? "").toLowerCase();
  return (t === "prep" && !!flags?.prep_paid) || (t.includes("business") && !t.startsWith("teen_") && !!flags?.business_paid);
}
