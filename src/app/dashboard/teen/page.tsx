// /dashboard/teen — Teen Programme learner home.
// First name only; no public profile. Under-13s get simpler wording.
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { ageFromDob } from "@/lib/family";
import { AVATAR_EMOJI } from "@/lib/family-shared";
import { loadMyCourseProgress } from "@/lib/course-progress";
import TeenActions from "./TeenActions";
import ProgressReports from "@/components/mail/ProgressReports";

export const dynamic = "force-dynamic";

export default async function TeenDashboard() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/teen-login");

  const db = createAdminClient();
  const { data: teen } = await db
    .from("teen_profiles")
    .select("first_name, avatar, status, date_of_birth")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!teen) redirect("/dashboard");

  const young = ageFromDob(teen.date_of_birth) < 13;
  const now = new Date().toISOString();
  const [courses, { data: sessions }] = await Promise.all([
    teen.status === "active" ? loadMyCourseProgress(supabase, user.id, "teen").catch(() => []) : Promise.resolve([]),
    db
      .from("one_on_one_sessions")
      .select("id, scheduled_at, meeting_link, status")
      .eq("student_id", user.id)
      .gte("scheduled_at", now)
      .order("scheduled_at")
      .limit(5),
  ]);
  const mine = courses.filter((c) => c.enrolled);

  const card = "bg-white rounded-2xl shadow-sm p-6";
  return (
    <div className="flex min-h-screen bg-[#f8f5fc]">
      <Sidebar role="teen" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-6">
        <header className="flex flex-wrap items-center gap-4">
          <span className="h-16 w-16 rounded-2xl bg-[#512d7c]/10 flex items-center justify-center text-4xl">
            {AVATAR_EMOJI[teen.avatar] ?? "🦉"}
          </span>
          <div>
            <h1 className="text-3xl font-extrabold text-[#512d7c]">Hi {teen.first_name}!</h1>
            <p className="text-gray-700">{young ? "Ready to learn something new today?" : "Here's your learning at a glance."}</p>
          </div>
        </header>

        <ProgressReports />

        {teen.status === "pending" && (
          <section className={`${card} border border-amber-200`}>
            <h2 className="text-xl font-bold text-[#512d7c]">{young ? "Almost ready!" : "Your profile is being checked"}</h2>
            <p className="text-gray-700 mt-1">
              {young
                ? "Our team is getting your space ready. Come back soon!"
                : "Our team is checking your profile. Your courses will appear here once it's approved."}
            </p>
          </section>
        )}
        {teen.status !== "pending" && teen.status !== "active" && (
          <section className={`${card} border border-red-200`}>
            <h2 className="text-xl font-bold text-[#512d7c]">Your profile is paused</h2>
            <p className="text-gray-700 mt-1">Please ask your parent to contact DGG Academy.</p>
          </section>
        )}

        {teen.status === "active" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <section className={card}>
              <h2 className="text-xl font-bold text-[#512d7c] mb-3">{young ? "My courses" : "Courses and progress"}</h2>
              {mine.length === 0 && (
                <p className="text-gray-700">
                  {young ? "No courses yet. Ask your parent!" : "You're not in a course yet. Your parent can enrol you."}
                </p>
              )}
              <div className="space-y-4">
                {mine.map((c) => (
                  <div key={c.id}>
                  <Link href={`/dashboard/learning/${c.id}`} className="block group">
                    <div className="flex justify-between text-gray-900 font-semibold group-hover:text-[#512d7c]">
                      <span>{c.title}</span>
                      <span>{c.pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-gray-100 mt-1">
                      <div className="h-2.5 rounded-full bg-[#f2b42c]" style={{ width: `${c.pct}%` }} />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {c.doneModules} of {c.totalModules} {young ? "parts done" : "modules done"} ·{" "}
                      {c.pct === 0 ? "Start" : "Continue"} →
                    </p>
                  </Link>
                  <Link href={`/dashboard/teen/class/${c.id}`} className="text-xs font-bold text-[#512d7c] underline">
                    {young ? "Talk to my class" : "Class chat"}
                  </Link>
                  </div>
                ))}
              </div>
              {mine.length > 0 && (
                <p className="text-xs text-gray-600 mt-4">
                  {young ? "Your tasks are inside each lesson." : "Assignments and quizzes are inside each course module."}
                </p>
              )}
            </section>

            <section className={card}>
              <h2 className="text-xl font-bold text-[#512d7c] mb-3">{young ? "My classes" : "Upcoming classes"}</h2>
              <p className="text-xs text-gray-500 -mt-2 mb-3">Times are Nigeria time.</p>
              {(sessions ?? []).filter((s) => s.status !== "cancelled").length === 0 ? (
                <p className="text-gray-700">No classes booked yet.</p>
              ) : (
                <ul className="space-y-2">
                  {(sessions ?? [])
                    .filter((s) => s.status !== "cancelled")
                    .map((s) => (
                      <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 text-gray-800">
                        <span>
                          {new Date(s.scheduled_at as string).toLocaleString("en-GB", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "Africa/Lagos",
                          })}
                        </span>
                        {s.meeting_link && (
                          <a
                            href={s.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-[#512d7c] underline"
                          >
                            Join
                          </a>
                        )}
                      </li>
                    ))}
                </ul>
              )}
              <Link href="/dashboard/teen/certificates" className="inline-block mt-5 text-sm font-bold text-[#512d7c] underline">
                {young ? "See my certificates" : "My certificates"} →
              </Link>
            </section>
          </div>
        )}

        <TeenActions young={young} />
      </div>
    </div>
  );
}
