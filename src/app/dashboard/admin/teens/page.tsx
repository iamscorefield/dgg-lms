// /dashboard/admin/teens — Teen Programme (Phase 2: approvals and courses).
// Phase 3 adds search/filters/CSV, tutor assignment, consent history,
// data-request handling and the safeguarding-lead section.
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getRole, getVerifiedUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { ageBand, ageFromDob } from "@/lib/family";
import TeenAdminTable, { type TeenRow } from "./TeenAdminTable";

export const dynamic = "force-dynamic";

export default async function AdminTeensPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  if ((await getRole(user.id)) !== "admin") redirect("/dashboard");

  const db = createAdminClient();
  const [{ data: teens }, { data: courses }, concerns, requests] = await Promise.all([
    db
      .from("teen_profiles")
      .select("user_id, parent_id, first_name, last_name, date_of_birth, state, track, username, status, created_at")
      .neq("status", "removed")
      .order("created_at", { ascending: false }),
    db.from("courses").select("id, title").eq("status", "published").order("title"),
    db.from("safeguarding_concerns").select("id", { count: "exact", head: true }).neq("status", "closed"),
    db.from("data_requests").select("id", { count: "exact", head: true }).in("status", ["open", "in_progress"]),
  ]);

  const parentIds = Array.from(new Set((teens ?? []).map((t) => t.parent_id)));
  const teenIds = (teens ?? []).map((t) => t.user_id);
  const [{ data: parents }, { data: phones }, { data: enrolled }] = await Promise.all([
    parentIds.length
      ? db.from("profiles").select("id, full_name, email").in("id", parentIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null; email: string | null }[] }),
    parentIds.length
      ? db.from("parent_settings").select("user_id, phone").in("user_id", parentIds)
      : Promise.resolve({ data: [] as { user_id: string; phone: string | null }[] }),
    teenIds.length
      ? db.from("enrollments").select("student_id, payment_status, courses(title)").in("student_id", teenIds)
      : Promise.resolve({ data: [] as { student_id: string; payment_status: string | null; courses: { title: string } | null }[] }),
  ]);

  const rows: TeenRow[] = (teens ?? []).map((t) => {
    const p = (parents ?? []).find((x) => x.id === t.parent_id);
    const age = ageFromDob(t.date_of_birth);
    return {
      id: t.user_id,
      name: `${t.first_name} ${t.last_name}`,
      username: t.username,
      dob: t.date_of_birth,
      age,
      band: ageBand(age),
      state: t.state,
      track: t.track,
      status: t.status,
      created: t.created_at,
      parent: p?.full_name ?? "—",
      parentEmail: p?.email ?? "",
      parentPhone: (phones ?? []).find((x) => x.user_id === t.parent_id)?.phone ?? "",
      courses: (enrolled ?? [])
        .filter((e) => e.student_id === t.user_id && e.payment_status === "paid")
        .map((e) => (e.courses as { title?: string } | null)?.title ?? "Course"),
    };
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#512d7c] pt-12 lg:pt-0">Teen Programme</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="px-4 py-2 rounded-full bg-amber-100 text-amber-900 font-semibold">
            Waiting for approval: {rows.filter((r) => r.status === "pending").length}
          </span>
          <span className="px-4 py-2 rounded-full bg-red-100 text-red-900 font-semibold">
            Open safeguarding concerns: {concerns.count ?? 0}
          </span>
          <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-900 font-semibold">
            Open data requests: {requests.count ?? 0}
          </span>
        </div>
        <p className="text-xs text-gray-600">
          Concern details and data requests are handled in the database for now; the safeguarding-lead view comes next.
        </p>
        <TeenAdminTable rows={rows} courses={(courses ?? []).map((c) => ({ id: c.id, title: c.title }))} />
      </div>
    </div>
  );
}
