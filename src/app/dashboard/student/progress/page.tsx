import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import ProgressReports from "@/components/mail/ProgressReports";
import { createServer } from "@/lib/supabase-server";
import { loadMyCourseProgress } from "@/lib/course-progress";
import { redirect } from "next/navigation";
import { Clock, BookOpen, CheckCircle, Flame, Calendar, Activity } from "lucide-react";

export default async function StudentProgressPage() {
  const supabase = await createServer();
  const { data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const userId = user.id;

  // Same numbers as the dashboard, the app and the admin view (lib/progress-rule.ts).
  const [all, { data: me }] = await Promise.all([
    loadMyCourseProgress(supabase, userId).catch(() => []),
    supabase.from("profiles").select("last_login_at, status").eq("id", userId).maybeSingle(),
  ]);
  const detailedCourseProgress = all.filter((c) => c.enrolled);

  const totalCourses = detailedCourseProgress.length;
  const completedCourses = detailedCourseProgress.filter((c) => c.status === "completed").length;
  const totalModulesFinished = detailedCourseProgress.reduce((n, c) => n + c.doneModules, 0);
  const totalLessonsRead = detailedCourseProgress.reduce((n, c) => n + c.lessonsRead, 0);
  const accountStatus = me?.status ?? "active";
  const lastLoginString = me?.last_login_at
    ? new Date(me.last_login_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" })
    : "Not recorded yet";

  return (
    <div className="flex min-h-screen bg-gray-50 text-slate-800">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-8">
        
        {/* Title Header Section */}
        <div className="text-left">
          <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">
            My Progress
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
            How far you are in each course you&apos;re enrolled in. The bar moves with every lesson you read, and a module counts as finished when you&apos;ve read its lessons and passed its quiz.
          </p>
        </div>

        <ProgressReports />

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 text-left">
            <div className="p-3 bg-purple-50 text-[#512d7c] rounded-xl"><BookOpen size={20} /></div>
            <div>
              <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">My Courses</p>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{totalCourses}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 text-left">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle size={20} /></div>
            <div>
              <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Completed</p>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{completedCourses}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 text-left">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Clock size={20} /></div>
            <div>
              <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Modules Finished</p>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{totalModulesFinished}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 text-left">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Flame size={20} /></div>
            <div>
              <p className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Lessons Read</p>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{totalLessonsRead}</p>
            </div>
          </div>
        </div>

        {/* Courses and account */}
        <div className="grid gap-6 lg:grid-cols-3">
          
          {/* Left: progress per course */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5 text-left">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Activity size={16} className="text-[#512d7c]" /> Progress by course
            </h2>
            
            {detailedCourseProgress.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium py-4">
                You&apos;re not enrolled in a course yet. <Link href="/dashboard/courses" className="font-bold text-[#512d7c] hover:underline">Pick a course</Link> to see your progress here.
              </p>
            ) : (
              <div className="space-y-6">
                {detailedCourseProgress.map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-3 transition hover:bg-slate-50/80">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight leading-snug">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-xs font-black text-[#512d7c] bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg shrink-0 font-mono">
                        {item.pct}% done
                      </span>
                    </div>

                    {/* Progress Fill Indicator Line */}
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-[#512d7c] to-[#f2b42c] h-full rounded-full transition-all duration-500" 
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-slate-500 font-bold">
                      <span>
                        Modules finished:{" "}
                        <span className="text-[#512d7c]">
                          {item.doneModules} of {item.totalModules}
                        </span>
                      </span>
                      <a href={`/dashboard/learning/${item.id}`} className="text-[#512d7c] hover:underline">
                        Continue →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: account */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 text-left h-fit">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Calendar size={16} className="text-[#512d7c]" /> Your account
            </h2>

            <div className="space-y-4 font-sans">
              <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-1">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Last sign-in</span>
                <p className="text-xs font-black text-slate-800">{lastLoginString}</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl space-y-1.5">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Account</span>
                <div className="text-xs text-slate-600 font-medium leading-relaxed space-y-1 font-sans">
                  <p className="flex items-center justify-between"><span className="text-slate-400">Email:</span> <span className="font-bold text-slate-800 truncate max-w-[150px]">{user.email}</span></p>
                  <p className="flex items-center justify-between"><span className="text-slate-400">Status:</span> <span
                      className={`font-bold uppercase text-[10px] px-1.5 rounded border ${
                        accountStatus === "active"
                          ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                          : "text-amber-700 bg-amber-50 border-amber-100"
                      }`}
                    >
                      {accountStatus.replace(/_/g, " ")}
                    </span></p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}