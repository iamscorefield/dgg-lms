// /dashboard/teen/certificates — a Teen Programme learner's certificates.
// The adult certificates page only knows the adult Prep, Business and Main
// tracks, so teens get this page: progress in their own courses, and any
// certificate the team has issued to them (with its public check link).
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { ageFromDob } from "@/lib/family";
import { loadMyCourseProgress } from "@/lib/course-progress";

export const dynamic = "force-dynamic";

const day = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "";

export default async function TeenCertificatesPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/teen-login");

  const db = createAdminClient();
  const { data: teen } = await db
    .from("teen_profiles")
    .select("status, date_of_birth")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!teen) redirect("/dashboard/certificates");
  if (teen.status !== "active") redirect("/dashboard/teen");
  const young = ageFromDob(teen.date_of_birth) < 13;

  const [courses, { data: ledgers }, { data: certs }] = await Promise.all([
    loadMyCourseProgress(supabase, user.id, "teen").catch(() => []),
    db.from("admin_ledgers").select("id, track_name, completion_date").eq("user_id", user.id),
    db.from("certifications").select("id, track_name, completion_date").eq("user_id", user.id),
  ]);
  const issued = [...(ledgers ?? []), ...(certs ?? [])];
  const mine = courses.filter((c) => c.enrolled);

  const card = "bg-white rounded-2xl shadow-sm p-6";
  return (
    <div className="flex min-h-screen bg-[#f8f5fc]">
      <Sidebar role="teen" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-6">
        <div className="pt-12 lg:pt-0">
          <Link href="/dashboard/teen" className="text-sm text-[#512d7c] underline">
            ← My learning
          </Link>
          <h1 className="text-3xl font-extrabold text-[#512d7c] mt-1">My certificates</h1>
          <p className="text-gray-700 mt-1">
            {young
              ? "Finish all the parts of a course and our team will make your certificate."
              : "Finish every module of a course (read the lessons and pass the quizzes). Our team then checks your work and issues your certificate."}
          </p>
        </div>

        <section className={card}>
          <h2 className="text-xl font-bold text-[#512d7c] mb-3">🏅 {young ? "My certificates" : "Issued certificates"}</h2>
          {issued.length === 0 ? (
            <p className="text-gray-700">{young ? "No certificates yet. Keep going!" : "No certificates yet."}</p>
          ) : (
            <ul className="space-y-3">
              {issued.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#f2b42c]/40 bg-[#f2b42c]/10 rounded-xl p-4">
                  <div>
                    <p className="font-bold text-gray-900">{c.track_name ?? "DGG Academy certificate"}</p>
                    <p className="text-xs text-gray-600">
                      {c.completion_date ? `Completed ${day(c.completion_date)} · ` : ""}Number: {c.id}
                    </p>
                  </div>
                  <Link href={`/verify/${encodeURIComponent(c.id)}`} className="text-sm font-bold text-[#512d7c] underline">
                    View certificate
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={card}>
          <h2 className="text-xl font-bold text-[#512d7c] mb-3">{young ? "How far I've got" : "Progress towards a certificate"}</h2>
          {mine.length === 0 ? (
            <p className="text-gray-700">{young ? "No courses yet. Ask your parent!" : "You're not in a course yet. Your parent can enrol you."}</p>
          ) : (
            <div className="space-y-4">
              {mine.map((c) => (
                <div key={c.id}>
                  <div className="flex justify-between text-gray-900 font-semibold">
                    <span>{c.title}</span>
                    <span>{c.pct === 100 ? "Done! Certificate on the way" : `${c.pct}%`}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-gray-100 mt-1">
                    <div className="h-2.5 rounded-full bg-[#f2b42c]" style={{ width: `${c.pct}%` }} />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {c.doneModules} of {c.totalModules} {young ? "parts done" : "modules done"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
