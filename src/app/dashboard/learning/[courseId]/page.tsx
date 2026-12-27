import { notFound, redirect } from "next/navigation";
import { createServer } from "@/lib/supabase-server";
import Sidebar from "@/components/Sidebar";

type ModuleWithCounts = {
  id: string | number;
  title: string | null;
  summary: string | null;
  sort_order: number | null;
  lessons_count: number;
  assessments_count: number;
  is_locked: boolean;
  required_tier_label: string | null;
  locked_by_order: boolean;
  is_finished: boolean;
};

type MainTier = "basic" | "standard" | "advance";

function resolveUnlockedModulesCount(
  rawTier: unknown,
  rawUnlockedCount: unknown,
  totalModulesCount: number
): { tier: MainTier; unlockedCount: number } {
  const tierStr = String(rawTier || "").toLowerCase().trim();
  const tier: MainTier =
    tierStr === "advance" || tierStr === "standard" || tierStr === "basic"
      ? tierStr
      : "basic";

  const numericOverride = Number(rawUnlockedCount);
  if (!Number.isNaN(numericOverride) && numericOverride > 0) {
    return { tier, unlockedCount: numericOverride };
  }

  if (tier === "advance") {
    return { tier, unlockedCount: Math.max(7, totalModulesCount) };
  }
  if (tier === "standard") {
    return { tier, unlockedCount: 4 };
  }
  return { tier: "basic", unlockedCount: 2 };
}

function getRequiredTierLabelForModuleIndex(moduleNumberOneBased: number): string {
  if (moduleNumberOneBased <= 2) return "Basic Tier";
  if (moduleNumberOneBased <= 4) return "Standard Tier";
  return "Advance Tier";
}

export default async function LearningPage(
  props: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await props.params;

  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const id = Number(courseId);
  if (Number.isNaN(id)) {
    notFound();
  }

  // 1) Load user profile with independent package payment flags
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("prep_paid, business_paid, role, status, terms_accepted_at")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    notFound();
  }

  // 2) Load course (including free flags)
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, title, course_type, is_free, price, status")
    .eq("id", id)
    .single();

  if (courseError || !course) {
    notFound();
  }

  // Draft courses are only visible to admins (for previewing).
  const isAdmin = profile.role === "admin";
  // Approved tutors can read every published adult course (to prepare and teach).
  // The database (private.can_study) applies the same rule to the lessons.
  const isTutorReader =
    profile.role === "tutor" && (profile.status ?? "active") === "active" && !!profile.terms_accepted_at;
  if (course.status !== "published" && !isAdmin) {
    notFound();
  }

  // 3) Check paid enrollment (including optional tier columns)
  const { data: paidEnrollment } = await supabase
    .from("enrollments")
    .select("id, payment_status, access_tier, unlocked_modules")
    .eq("student_id", user.id)
    .eq("course_id", id)
    .eq("payment_status", "paid")
    .maybeSingle();

  const hasPaidEnrollment = !!paidEnrollment;

  // 4) Access rules & Strict Tier-Based Payment Gating
  const cType = (course.course_type || "").toLowerCase();
  // Teen Programme courses: every paid level gets all modules (levels only
  // change live-class time), so they never use the adult tier unlock.
  const isTeenCourse = cType.startsWith("teen_");
  // Teen courses are only for teens (and admins); teens only see teen courses.
  if (isTeenCourse && !isAdmin && profile.role !== "teen") notFound();
  if (profile.role === "tutor" && !isTutorReader) redirect("/pending-approval");
  if (!isTeenCourse && profile.role === "teen") redirect("/dashboard/teen");
  const isPrecourse =
    cType === "precourse" || cType === "prep_course" || cType === "prep";
  const isBusiness = cType.includes("business");
  // Not price: Prep and Business courses have price 0 because they are sold as
  // packages, so price 0 does not mean free. (Same rule as the database's
  // private.can_study, which is what actually guards the lessons.)
  const isFreeCourse =
    !isPrecourse &&
    !isBusiness &&
    (course.is_free === true || cType.includes("free") || cType.includes("resource"));

  const isMainTieredCourse =
    !isFreeCourse && !isPrecourse && !isBusiness && !isTeenCourse && !isAdmin && !isTutorReader;

  let hasAccess = false;
  if (isAdmin || isTutorReader || isFreeCourse) {
    hasAccess = true;
  } else if (isPrecourse) {
    hasAccess = profile.prep_paid === true || hasPaidEnrollment;
  } else if (isBusiness) {
    hasAccess = profile.business_paid === true || hasPaidEnrollment;
  } else {
    hasAccess = hasPaidEnrollment;
  }

  if (!hasAccess) {
    if (isBusiness) {
      redirect("/dashboard/business?error=payment_required");
    } else if (isTeenCourse) {
      redirect("/dashboard/teen");
    } else if (isPrecourse) {
      redirect("/dashboard/precourse");
    } else {
      redirect(`/dashboard/courses?error=payment_required`);
    }
  }

  // 5) Load modules
  const { data: modulesData, error: modulesError } = await supabase
    .from("course_modules")
    .select("id, title, summary, sort_order")
    .eq("course_id", Number(courseId))
    .order("sort_order", { ascending: true });

  if (modulesError) {
    console.error("Error loading modules:", modulesError);
  }

  const rawModulesList = modulesData || [];
  const { tier: activeMainTier, unlockedCount } = isMainTieredCourse
    ? resolveUnlockedModulesCount(
        paidEnrollment?.access_tier,
        paidEnrollment?.unlocked_modules,
        rawModulesList.length
      )
    : { tier: "advance" as MainTier, unlockedCount: rawModulesList.length };

  // Modules open in order: a module needs the previous one fully finished.
  const { data: progressRows } = rawModulesList.length
    ? await supabase
        .from("user_module_progress")
        .select("module_id, lessons_completed, assessments_completed")
        .eq("user_id", user.id)
        .in("module_id", rawModulesList.map((m) => String(m.id)))
    : { data: [] as { module_id: string; lessons_completed: boolean; assessments_completed: boolean }[] };
  const finishedModuleIds = new Set(
    (progressRows || [])
      .filter((p) => p.lessons_completed && p.assessments_completed)
      .map((p) => String(p.module_id))
  );

  // 6) Lesson counts come from lesson_outline (titles only, so locked modules
  // can still show how many lessons they have); quiz counts from assessment_banks.
  // Both use the module position index ("1", "2", etc.).
  const { data: outline } = await supabase.rpc("lesson_outline", { p_course_id: id });
  const modules: ModuleWithCounts[] = await Promise.all(
    rawModulesList.map(async (m, index) => {
      const moduleNumOneBased = index + 1;
      const moduleNumStr = String(moduleNumOneBased);

      const assessmentsRes = await supabase
        .from("assessment_banks")
        .select("lesson_number")
        .eq("course_id", String(id))
        .eq("module_id", moduleNumStr);

      const uniqueLessons = new Set(
        (outline || []).filter((s) => s.module_id === moduleNumStr).map((s) => s.lesson_number)
      );
      const uniqueAssessments = new Set(
        (assessmentsRes.data || []).map((a) => a.lesson_number)
      );

      const isLocked = isMainTieredCourse && moduleNumOneBased > unlockedCount;
      const previous = index > 0 ? rawModulesList[index - 1] : null;
      const lockedByOrder = !isAdmin && !isTutorReader && !isLocked && !!previous && !finishedModuleIds.has(String(previous.id));

      return {
        locked_by_order: lockedByOrder,
        is_finished: finishedModuleIds.has(String(m.id)),
        id: m.id,
        title: m.title,
        summary: m.summary,
        sort_order: m.sort_order,
        lessons_count: uniqueLessons.size > 0 ? uniqueLessons.size : 4,
        assessments_count: uniqueAssessments.size > 0 ? uniqueAssessments.size : 4,
        is_locked: isLocked,
        required_tier_label: isLocked
          ? getRequiredTierLabelForModuleIndex(moduleNumOneBased)
          : null,
      };
    })
  );

  const nextUpgradeTier: MainTier =
    activeMainTier === "basic" ? "standard" : "advance";

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={isTutorReader ? "tutor" : "student"} />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-semibold text-[#512d7c] uppercase tracking-wide mb-1">
                Your course
              </p>
              <h1 className="text-lg md:text-xl font-bold text-gray-900">
                {course.title}
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Select an unlocked module to open its lessons and assessments in
                the learning viewer.
              </p>
            </div>
            <a
              href="/dashboard/student"
              className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-4 py-2 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
            >
              Back to your dashboard
            </a>
          </div>

          {isMainTieredCourse && (
            <div className="mb-6 rounded-2xl border border-purple-200/80 bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-2xs">
              <div className="text-xs text-slate-700">
                <span className="font-black uppercase tracking-wider text-[#512d7c]">
                  Current Tier: {activeMainTier.toUpperCase()}
                </span>{" "}
                • Unlocked{" "}
                <strong>
                  {Math.min(unlockedCount, modules.length || unlockedCount)} of{" "}
                  {modules.length || 7}
                </strong>{" "}
                modules.
              </div>
              {activeMainTier !== "advance" && (
                <a
                  href={`/dashboard/courses/${course.id}?upgrade=true&tier=${nextUpgradeTier}`}
                  className="inline-flex items-center justify-center rounded-full bg-[#f2b42c] hover:bg-[#e0a51a] text-black font-black text-[11px] uppercase tracking-wider px-4 py-2 transition"
                >
                  Upgrade Tier →
                </a>
              )}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {modules.length === 0 ? (
              <p className="text-xs text-gray-500">
                Modules for this course are coming soon.
              </p>
            ) : (
              modules.map((m, index) => {
                const modulePosition = index + 1;
                const targetTierForLockedModule: MainTier =
                  modulePosition <= 4 ? "standard" : "advance";

                if (m.is_locked) {
                  return (
                    <div
                      key={m.id}
                      className="block rounded-2xl border border-slate-200 bg-slate-100/80 p-4 opacity-80"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-500">
                          {modulePosition}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold text-slate-700">
                              {m.title || `Module ${modulePosition}`}
                            </h2>
                            <span className="rounded-full bg-purple-100 text-[#512d7c] text-[10px] font-black uppercase px-2.5 py-0.5">
                              {m.required_tier_label || "Upgrade"}
                            </span>
                          </div>
                          {m.summary && (
                            <p className="mt-1 text-[11px] text-slate-500">
                              {m.summary}
                            </p>
                          )}
                          <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                            <span>
                              {m.lessons_count} lesson
                              {m.lessons_count === 1 ? "" : "s"}
                            </span>
                            <span>
                              {m.assessments_count} assessment
                              {m.assessments_count === 1 ? "" : "s"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <a
                          href={`/dashboard/courses/${course.id}?upgrade=true&tier=${targetTierForLockedModule}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#512d7c] hover:underline"
                        >
                          Locked • Upgrade to unlock →
                        </a>
                      </div>
                    </div>
                  );
                }

                if (m.locked_by_order) {
                  return (
                    <div
                      key={m.id}
                      className="block rounded-2xl border border-slate-200 bg-slate-50 p-4 opacity-80 cursor-not-allowed"
                      title={`Finish Module ${modulePosition - 1} to unlock`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-400">
                          {modulePosition}
                        </span>
                        <div className="flex-1">
                          <h2 className="text-sm font-semibold text-slate-500">
                            {m.title || `Module ${modulePosition}`}
                          </h2>
                          {m.summary && (
                            <p className="mt-1 text-[11px] text-slate-400">{m.summary}</p>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                          🔒 Finish Module {modulePosition - 1} to unlock
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <a
                    key={m.id}
                    href={`/dashboard/learning/${course.id}/${m.id}`}
                    className="block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-purple-50 border border-purple-100 text-[11px] font-semibold text-[#512d7c]">
                        {modulePosition}
                      </span>
                      <div className="flex-1">
                        <h2 className="text-sm font-semibold text-gray-900">
                          {m.title || `Module ${modulePosition}`}
                        </h2>
                        {m.summary && (
                          <p className="mt-1 text-[11px] text-gray-600">
                            {m.summary}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-3 text-[11px] text-gray-500">
                          <span>
                            {m.lessons_count} lesson
                            {m.lessons_count === 1 ? "" : "s"}
                          </span>
                          <span>
                            {m.assessments_count} assessment
                            {m.assessments_count === 1 ? "" : "s"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#512d7c]">
                        {m.is_finished ? "✓ Completed · Review" : "Go to module"}
                        <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </a>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}