// /dashboard/admin/enquiries — messages from the public Contact page and
// mentorship requests, newest first. The team also gets each one by email.
import { redirect } from "next/navigation";
import { Mail, MessageSquare, GraduationCap } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { getRole, getVerifiedUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" }) : "";

export default async function AdminEnquiriesPage() {
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  if ((await getRole(user.id)) !== "admin") redirect("/dashboard");

  const db = createAdminClient();
  const [{ data: contacts }, { data: mentorship }] = await Promise.all([
    db.from("contact_messages").select("id, created_at, name, email, subject, message").order("created_at", { ascending: false }).limit(100),
    db
      .from("mentorship_requests")
      .select("id, created_at, student_name, student_email, student_phone, learning_goal, preferred_schedule, status, track_slug, tutor_id")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const tutorIds = Array.from(new Set((mentorship ?? []).map((m) => m.tutor_id).filter((x): x is string => !!x)));
  const { data: tutors } = tutorIds.length
    ? await db.from("profiles").select("id, full_name").in("id", tutorIds)
    : { data: [] as { id: string; full_name: string | null }[] };
  const tutorName = new Map((tutors ?? []).map((t) => [t.id, t.full_name ?? "Tutor"]));

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 space-y-8 min-w-0">
        <div className="pt-12 lg:pt-0">
          <h1 className="text-3xl font-extrabold text-[#512d7c]">Enquiries</h1>
          <p className="text-sm text-slate-600 mt-1">
            Messages from the Contact page and mentorship requests. Each one is also emailed to the team.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#512d7c]">
            <MessageSquare size={18} /> Contact messages ({contacts?.length ?? 0})
          </h2>
          {!contacts?.length ? (
            <p className="text-sm text-slate-500 bg-white rounded-2xl border p-6">No contact messages yet.</p>
          ) : (
            contacts.map((c) => (
              <article key={c.id} className="bg-white rounded-2xl border p-5 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">{c.subject || "No subject"}</p>
                  <span className="text-xs text-slate-500">{when(c.created_at)}</span>
                </div>
                <p className="text-sm text-slate-700">
                  {c.name} ·{" "}
                  <a className="text-[#512d7c] underline" href={`mailto:${c.email}?subject=${encodeURIComponent(`Re: ${c.subject ?? "your message"}`)}`}>
                    {c.email}
                  </a>
                </p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{c.message}</p>
              </article>
            ))
          )}
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#512d7c]">
            <GraduationCap size={18} /> Mentorship requests ({mentorship?.length ?? 0})
          </h2>
          {!mentorship?.length ? (
            <p className="text-sm text-slate-500 bg-white rounded-2xl border p-6">No mentorship requests yet.</p>
          ) : (
            mentorship.map((m) => (
              <article key={m.id} className="bg-white rounded-2xl border p-5 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">{m.student_name}</p>
                  <span className="text-xs text-slate-500">{when(m.created_at)}</span>
                </div>
                <p className="text-sm text-slate-700 flex flex-wrap gap-x-3 gap-y-1">
                  <a className="inline-flex items-center gap-1 text-[#512d7c] underline" href={`mailto:${m.student_email}?subject=${encodeURIComponent("Your DGG Academy mentorship request")}`}>
                    <Mail size={14} /> {m.student_email}
                  </a>
                  {m.student_phone && <span>{m.student_phone}</span>}
                  <span>Tutor: {m.tutor_id ? tutorName.get(m.tutor_id) ?? "Tutor" : "Any"}</span>
                  {m.track_slug && <span>Track: {m.track_slug}</span>}
                  {m.preferred_schedule && <span>Best times: {m.preferred_schedule}</span>}
                  <span className="px-2 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold capitalize">{m.status ?? "pending"}</span>
                </p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{m.learning_goal}</p>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
