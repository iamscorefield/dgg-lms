// /dashboard/admin/teens — Teen Programme admin.
// Learners (search, filters, CSV, approvals, courses, tutors, consent history),
// data requests, tutor safeguarding checks, safeguarding concerns (details for
// the safeguarding lead only) and the audit log.
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getRole, getVerifiedUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { ageBand, ageFromDob } from "@/lib/family";
import { isSafeguardingLead } from "@/lib/staff";
import TeenAdminTable, { type TeenRow } from "./TeenAdminTable";
import TeenAdminPanels, { type AuditRow, type ConcernRow, type RequestRow, type TutorRow } from "./TeenAdminPanels";

export const dynamic = "force-dynamic";

export default async function AdminTeensPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  if ((await getRole(user.id)) !== "admin") redirect("/dashboard");
  const isLead = await isSafeguardingLead(user.id);

  const db = createAdminClient();
  const [{ data: teens }, { data: courses }, { data: tutors }, { data: clearances }, { data: requests }, { data: audit }, concernCount] =
    await Promise.all([
      db
        .from("teen_profiles")
        .select("user_id, parent_id, first_name, last_name, date_of_birth, gender, school, state, track, username, status, created_at")
        .neq("status", "removed")
        .order("created_at", { ascending: false }),
      db.from("courses").select("id, title").eq("status", "published").order("title"),
      db.from("profiles").select("id, full_name, email").eq("role", "tutor").order("full_name"),
      db.from("tutor_safeguarding").select("*"),
      db.from("data_requests").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("audit_log").select("*").order("created_at", { ascending: false }).limit(150),
      db.from("safeguarding_concerns").select("id", { count: "exact", head: true }).neq("status", "closed"),
    ]);

  const teenIds = (teens ?? []).map((t) => t.user_id);
  const parentIds = Array.from(new Set((teens ?? []).map((t) => t.parent_id)));
  const [{ data: parents }, { data: phones }, { data: enrolled }, { data: consents }] = await Promise.all([
    parentIds.length
      ? db.from("profiles").select("id, full_name, email").in("id", parentIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null; email: string | null }[] }),
    parentIds.length
      ? db.from("parent_settings").select("user_id, phone").in("user_id", parentIds)
      : Promise.resolve({ data: [] as { user_id: string; phone: string | null }[] }),
    teenIds.length
      ? db.from("enrollments").select("id, student_id, course_id, payment_status, courses(title)").in("student_id", teenIds)
      : Promise.resolve({ data: [] as { id: number; student_id: string; course_id: number; payment_status: string | null; courses: { title: string } | null }[] }),
    teenIds.length
      ? db.from("teen_consents").select("teen_id, consent_type, granted, policy_version, created_at").in("teen_id", teenIds).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as { teen_id: string; consent_type: string; granted: boolean; policy_version: string; created_at: string }[] }),
  ]);
  const enrollmentIds = (enrolled ?? []).map((e) => e.id);
  const { data: assignments } = enrollmentIds.length
    ? await db.from("one_on_one_assignments").select("enrollment_id, tutor_id").in("enrollment_id", enrollmentIds)
    : { data: [] as { enrollment_id: number; tutor_id: string }[] };

  const tutorName = new Map((tutors ?? []).map((t) => [t.id, t.full_name ?? t.email ?? "Tutor"]));
  const today = new Date().toISOString().slice(0, 10);
  const clearanceOf = new Map((clearances ?? []).map((c) => [c.tutor_id, c]));
  const isCleared = (id: string) => {
    const c = clearanceOf.get(id);
    return !!c?.cleared && (!c.expires_on || c.expires_on >= today);
  };

  const rows: TeenRow[] = (teens ?? []).map((t) => {
    const p = (parents ?? []).find((x) => x.id === t.parent_id);
    const age = ageFromDob(t.date_of_birth);
    const current = new Map<string, boolean>();
    (consents ?? [])
      .filter((c) => c.teen_id === t.user_id)
      .forEach((c) => {
        if (!current.has(c.consent_type)) current.set(c.consent_type, c.granted);
      });
    return {
      id: t.user_id,
      firstName: t.first_name,
      lastName: t.last_name,
      username: t.username,
      dob: t.date_of_birth,
      age,
      band: ageBand(age),
      gender: t.gender,
      school: t.school,
      state: t.state,
      track: t.track,
      status: t.status,
      created: t.created_at,
      parent: p?.full_name ?? "—",
      parentEmail: p?.email ?? "",
      parentPhone: (phones ?? []).find((x) => x.user_id === t.parent_id)?.phone ?? "",
      consents: Object.fromEntries(current),
      consentLog: (consents ?? [])
        .filter((c) => c.teen_id === t.user_id)
        .map((c) => ({ type: c.consent_type, granted: c.granted, version: c.policy_version, at: c.created_at })),
      enrolments: (enrolled ?? [])
        .filter((e) => e.student_id === t.user_id)
        .map((e) => {
          const a = (assignments ?? []).find((x) => x.enrollment_id === e.id);
          return {
            id: e.id,
            courseId: e.course_id,
            course: (e.courses as { title?: string } | null)?.title ?? `Course ${e.course_id}`,
            status: e.payment_status,
            tutorId: a?.tutor_id ?? null,
            tutorName: a ? tutorName.get(a.tutor_id) ?? "Tutor" : null,
          };
        }),
    };
  });

  const nameOf = new Map<string, string>();
  rows.forEach((r) => nameOf.set(r.id, `${r.firstName} ${r.lastName} (teen)`));
  (parents ?? []).forEach((p) => nameOf.set(p.id, `${p.full_name ?? p.email} (parent)`));
  (tutors ?? []).forEach((t) => nameOf.set(t.id, `${t.full_name ?? t.email} (tutor)`));

  // Names for request subjects / audit actors not already known.
  const unknownIds = Array.from(
    new Set(
      [...(requests ?? []).flatMap((r) => [r.requested_by, r.subject_id]), ...(audit ?? []).map((a) => a.actor_id)].filter(
        (x): x is string => !!x && !nameOf.has(x)
      )
    )
  );
  if (unknownIds.length) {
    const { data: extra } = await db.from("profiles").select("id, full_name, email, role").in("id", unknownIds);
    (extra ?? []).forEach((p) => nameOf.set(p.id, `${p.full_name ?? p.email} (${p.role})`));
  }

  const requestRows: RequestRow[] = (requests ?? []).map((r) => ({
    id: r.id,
    requestedBy: nameOf.get(r.requested_by) ?? r.requested_by.slice(0, 8),
    subject: r.subject_id ? nameOf.get(r.subject_id) ?? r.subject_id.slice(0, 8) : "—",
    subjectIsTeen: !!r.subject_id && (nameOf.get(r.subject_id) ?? "").endsWith("(teen)"),
    type: r.request_type,
    status: r.status,
    notes: r.notes,
    created: r.created_at,
  }));

  const tutorRows: TutorRow[] = (tutors ?? []).map((t) => {
    const c = clearanceOf.get(t.id);
    return {
      id: t.id,
      name: t.full_name ?? t.email ?? "Tutor",
      email: t.email ?? "",
      cleared: isCleared(t.id),
      checkType: c?.check_type ?? "",
      checkedOn: c?.checked_on ?? "",
      expiresOn: c?.expires_on ?? "",
      notes: c?.notes ?? "",
      expired: !!c?.cleared && !!c.expires_on && c.expires_on < today,
    };
  });

  let concernRows: ConcernRow[] | null = null;
  if (isLead) {
    const { data: concerns } = await db.from("safeguarding_concerns").select("*").order("created_at", { ascending: false }).limit(200);
    concernRows = (concerns ?? []).map((c) => ({
      id: c.id,
      reporter: c.reporter_id ? nameOf.get(c.reporter_id) ?? c.reporter_role ?? "—" : "—",
      reporterRole: c.reporter_role,
      teen: c.teen_id ? nameOf.get(c.teen_id) ?? "Teen learner" : null,
      description: c.description,
      status: c.status,
      notes: c.notes ?? "",
      actionsTaken: c.actions_taken ?? "",
      created: c.created_at,
    }));
  }

  const auditRows: AuditRow[] = (audit ?? []).map((a) => ({
    id: a.id,
    at: a.created_at,
    actor: a.actor_id ? nameOf.get(a.actor_id) ?? a.actor_id.slice(0, 8) : "system",
    action: a.action,
    subject: a.subject_id ? `${a.subject_type}: ${nameOf.get(a.subject_id) ?? a.subject_id.slice(0, 8)}` : "",
    details: a.details ? JSON.stringify(a.details) : "",
  }));

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-8 min-w-0">
        <h1 className="text-3xl font-extrabold text-[#512d7c] pt-12 lg:pt-0">Teen Programme</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="px-4 py-2 rounded-full bg-amber-100 text-amber-900 font-semibold">
            Waiting for approval: {rows.filter((r) => r.status === "pending").length}
          </span>
          <a href="#safeguarding" className="px-4 py-2 rounded-full bg-red-100 text-red-900 font-semibold">
            Open safeguarding concerns: {concernCount.count ?? 0}
          </a>
          <a href="#requests" className="px-4 py-2 rounded-full bg-blue-100 text-blue-900 font-semibold">
            Open data requests: {requestRows.filter((r) => r.status === "open" || r.status === "in_progress").length}
          </a>
          <a href="#tutors" className="px-4 py-2 rounded-full bg-green-100 text-green-900 font-semibold">
            Cleared tutors: {tutorRows.filter((t) => t.cleared).length}
          </a>
        </div>
        <TeenAdminTable
          rows={rows}
          courses={(courses ?? []).map((c) => ({ id: c.id, title: c.title }))}
          clearedTutors={tutorRows.filter((t) => t.cleared).map((t) => ({ id: t.id, name: t.name }))}
        />
        <TeenAdminPanels requests={requestRows} tutors={tutorRows} concerns={concernRows} openConcerns={concernCount.count ?? 0} audit={auditRows} />
      </div>
    </div>
  );
}
