"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import ProgressReports from "@/components/mail/ProgressReports";
import { createBrowser } from "@/lib/supabase-client";
import { loadMyCourseProgress, type CourseProgress } from "@/lib/course-progress";
import { BookOpen, Layers, CheckCircle2, Clock } from "lucide-react";

type CourseProgressItem = Pick<CourseProgress, "id" | "title" | "status" | "pct" | "doneModules" | "totalModules">;

export default function InProgressPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [prepCourses, setPrepCourses] = useState<CourseProgressItem[]>([]);
  const [businessCourses, setBusinessCourses] = useState<CourseProgressItem[]>([]);
  const [mainCourses, setMainCourses] = useState<CourseProgressItem[]>([]);

  useEffect(() => {
    async function syncProgressDashboard() {
      try {
        const supabase = createBrowser();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const all = await loadMyCourseProgress(supabase, user.id);
        setPrepCourses(all.filter((c) => c.courseType === "prep"));
        setBusinessCourses(all.filter((c) => c.courseType === "business"));
        // Main and free courses: only the ones this student is enrolled in or has started.
        setMainCourses(all.filter((c) => c.courseType !== "prep" && c.courseType !== "business" && (c.enrolled || c.started)));
      } catch (err) {
        console.error("Progress load failed:", err);
        setLoadError("We couldn't load your progress. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    }

    syncProgressDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#faf9fc]">
        <Sidebar role="student" />
        <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-10 font-mono text-xs uppercase tracking-widest text-[#512d7c] animate-pulse text-left">
          Loading your progress...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#faf9fc] text-slate-800 font-sans antialiased">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-8 lg:p-10 space-y-8 text-left">
        <div>
          <h1 className="text-3xl font-black text-[#512d7c] tracking-tight uppercase">Courses In Progress</h1>
          <p className="text-xs sm:text-sm font-medium text-slate-400 mt-0.5">
            A module counts as done when you finish its lessons and its assessments.
          </p>
        </div>

        <ProgressReports />

        {loadError && (
          <div className="p-4 rounded-2xl border border-red-200 bg-red-50 text-sm font-bold text-red-700">{loadError}</div>
        )}

        <div className="grid gap-8 lg:grid-cols-3 items-start">
          
          <div className="lg:col-span-2 space-y-8">
            <TrackSection title="Prep Programme" courses={prepCourses} empty="No prep courses are published yet." />
            <TrackSection title="Business Startup Track" courses={businessCourses} empty="No business courses are published yet." />
          </div>

          {/* DYNAMIC PREMIUM CORE TRACKS CONTAINER */}
          <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
              <BookOpen size={16} className="text-[#512d7c]" /> My Main &amp; Free Courses
            </h2>

            {mainCourses.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-200 rounded-2xl">
                <p className="text-xs font-semibold text-slate-400 leading-normal">You haven&apos;t started a main or free course yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {mainCourses.map((course) => (
                  <div key={course.id} className="p-4 border border-slate-100 rounded-2xl space-y-3 bg-white shadow-3xs">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-xs font-black text-slate-800 uppercase tracking-tight line-clamp-2">{course.title}</h3>
                      <span className="text-[8px] font-mono font-black text-white bg-[#512d7c] px-1.5 py-0.5 rounded shrink-0">CORE</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#f2b42c]" style={{ width: `${course.pct}%` }} />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 block text-right font-mono">{course.doneModules}/{course.totalModules} MODULES · {course.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
function TrackSection({ title, courses, empty }: { title: string; courses: CourseProgressItem[]; empty: string }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
      <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
        <Layers size={16} className="text-[#512d7c]" /> {title} ({courses.length} {courses.length === 1 ? "course" : "courses"})
      </h2>
      {courses.length === 0 ? (
        <p className="text-xs font-medium text-slate-400 italic py-4">{empty}</p>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => {
            const isDone = course.status === "completed";
            const isStarted = course.status === "in_progress";
            return (
              <div key={course.id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-slate-50">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-slate-800">{course.title}</h3>
                  <p className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    {isDone ? (
                      <span className="text-emerald-600 flex items-center gap-1"><CheckCircle2 size={11} /> Completed</span>
                    ) : isStarted ? (
                      <span className="text-[#512d7c] flex items-center gap-1"><Clock size={11} /> Active</span>
                    ) : (
                      <span className="text-slate-400">Not Started</span>
                    )}
                  </p>
                </div>
                <div className="w-full sm:w-48 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-black text-slate-500 font-mono">
                    <span>{course.doneModules}/{course.totalModules} MODULES</span>
                    <span className="text-[#512d7c]">{course.pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200/60 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${isDone ? "bg-emerald-500" : "bg-[#512d7c]"}`} style={{ width: `${course.pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
