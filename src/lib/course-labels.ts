// Plain names for course types and progress states, for badges on student,
// tutor and parent pages (the database values like "main" or "in_progress"
// never show on screen).

const TYPE_LABEL: Record<string, string> = {
  free: "Free course",
  prep: "Prep",
  business: "Business",
  main: "Advanced track",
  teen_free: "Teen · Free",
  teen_prep: "Teen · Prep",
  teen_main: "Teen · Main",
};

export function courseTypeLabel(type: string | null | undefined, fallback = "Course"): string {
  const t = String(type ?? "").toLowerCase();
  return TYPE_LABEL[t] ?? fallback;
}

const STATUS_LABEL: Record<string, string> = {
  completed: "Completed",
  in_progress: "In progress",
  not_started: "Not started",
};

export function progressStatusLabel(status: string | null | undefined): string {
  return STATUS_LABEL[String(status ?? "")] ?? "Not started";
}
