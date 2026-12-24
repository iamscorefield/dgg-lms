// /dashboard/tutor/teens — a tutor's Teen Programme learners: first name and
// age band only (never surname, birth date or contact details).
import Link from "next/link";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export default async function TutorTeensPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: roster }, { data: clearance }] = await Promise.all([
    supabase.rpc("tutor_teen_roster"),
    supabase.from("tutor_safeguarding").select("cleared, expires_on").eq("tutor_id", user.id).maybeSingle(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const cleared = !!clearance?.cleared && (!clearance.expires_on || clearance.expires_on >= today);

  const byCourse = new Map<number, { title: string; teens: { id: string; name: string; band: string }[] }>();
  (roster ?? []).forEach((r) => {
    const c = byCourse.get(r.course_id) ?? { title: r.course_title, teens: [] };
    if (!c.teens.some((t) => t.id === r.teen_id)) c.teens.push({ id: r.teen_id, name: r.first_name, band: r.age_band });
    byCourse.set(r.course_id, c);
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="tutor" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#512d7c] pt-12 lg:pt-0">Teen Programme</h1>
        {!cleared ? (
          <section className="bg-white rounded-2xl shadow-sm p-6 text-gray-700">
            You need a current safeguarding clearance from DGG before you can teach Teen Programme learners. Please
            contact the DGG team.
          </section>
        ) : byCourse.size === 0 ? (
          <section className="bg-white rounded-2xl shadow-sm p-6 text-gray-700">No teen learners are assigned to you yet.</section>
        ) : (
          <>
            <p className="text-sm text-gray-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Teen Programme rules: talk with learners only in the class channel or live class. No private messages, no
              phone, WhatsApp or social media contact. Report any worry with &ldquo;Report a concern&rdquo;. See the{" "}
              <Link href="/safeguarding" className="underline" target="_blank">
                Child Safeguarding Policy
              </Link>
              .
            </p>
            {[...byCourse].map(([courseId, c]) => (
              <section key={courseId} className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#512d7c]">{c.title}</h2>
                  <Link
                    href={`/dashboard/tutor/teens/class/${courseId}`}
                    className="px-4 py-2 rounded-full bg-[#f2b42c] text-black font-bold text-sm"
                  >
                    Open class channel
                  </Link>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {c.teens.map((t) => (
                    <li key={t.id} className="px-3 py-1.5 rounded-full bg-[#512d7c]/5 text-sm text-gray-800">
                      {t.name} <span className="text-gray-500">· age {t.band}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
