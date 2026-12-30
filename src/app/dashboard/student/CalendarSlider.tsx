"use client";

// Study planner. Students plan study hours for any day (saved in
// student_learning_schedules), edit or delete them, and tick them off when
// done. An empty day can be filled with the 4-hour plan in one click.
// Rows with lesson_number 0 are breaks.

import { useState, useEffect, useCallback } from "react";
import { useLoadOnMount, useLoadWhen } from "@/lib/use-load";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errors";

type Slot = {
  id: string;
  course_title: string;
  module_number: number;
  lesson_number: number;
  start_time: string; // "HH:MM:SS"
  duration_hours: number;
  is_completed: boolean;
};

type Draft = {
  id?: string;
  isBreak: boolean;
  course: string;
  module: number;
  lesson: number;
  time: string; // "HH:MM"
  hours: number;
};

/** "13:00:00" + 1h -> "1:00 PM – 2:00 PM" */
function timeRange(start: string, hours: number): string {
  const [h, m] = start.split(":").map(Number);
  const from = new Date(2000, 0, 1, h, m);
  const to = new Date(2000, 0, 1, h + hours, m);
  return `${format(from, "h:mm a")} – ${format(to, "h:mm a")}`;
}

const REMIND_KEY = "dgg-study-remind";

/** Course titles without the subtitle after the colon. */
const shortTitle = (t: string) => t.split(":")[0].trim();

export default function CalendarSlider() {
  const supabase = createBrowser();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date()));
  const [currentTime, setCurrentTime] = useState<string>(() => format(new Date(), "h:mm:ss a"));
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
    const [saving, setSaving] = useState(false);
  // Email reminders: the plan each morning, and a nudge after a missed session.
  // Saved on each planned hour (email_reminder_enabled); remembered here for new hours.
  const [remind, setRemind] = useState(false);


  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(format(new Date(), "h:mm:ss a")), 1000);
    return () => clearInterval(timer);
  }, []);

  // The student's own courses (paid or started); free courses if none yet.
  const loadCourses = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const [enr, prog] = await Promise.all([
        supabase.from("enrollments").select("course_id").eq("student_id", user.id).eq("payment_status", "paid"),
        supabase.from("user_module_progress").select("module_id").eq("user_id", user.id),
      ]);
      const moduleIds = (prog.data ?? []).map((p) => p.module_id);
      const mods = moduleIds.length
        ? (await supabase.from("course_modules").select("course_id").in("id", moduleIds)).data ?? []
        : [];
      const ids = [...new Set([...(enr.data ?? []).map((e) => e.course_id), ...mods.map((m) => m.course_id)])];
      const { data: own } = ids.length
        ? await supabase.from("courses").select("title").in("id", ids).eq("status", "published")
        : { data: [] as { title: string }[] };
      let titles = (own ?? []).map((c) => shortTitle(c.title));
      if (titles.length === 0) {
        const { data: free } = await supabase
          .from("courses")
          .select("title, course_type")
          .eq("is_free", true)
          .eq("status", "published");
        titles = (free ?? []).filter((c) => !String(c.course_type ?? "").startsWith("teen_")).map((c) => shortTitle(c.title));
      }
      setCourses([...new Set(titles)].sort());
    } catch (err) {
      console.error("Could not load courses for the planner:", errorMessage(err));
    }
  }, [supabase]);

  const fetchDay = useCallback(
    async (day: Date) => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await supabase
          .from("student_learning_schedules")
          .select("id, course_title, module_number, lesson_number, start_time, duration_hours, is_completed")
          .eq("user_id", user.id)
          .eq("scheduled_date", format(day, "yyyy-MM-dd"))
          .order("start_time", { ascending: true });
        if (error) throw error;
        setSlots((data ?? []) as Slot[]);
      } catch (err) {
        toast.error(`Couldn't load your plan: ${errorMessage(err)}`);
      } finally {
        setLoading(false);
      }
    },
    [supabase]
  );

    useLoadOnMount(loadCourses);
  useLoadOnMount(async () => {
    let on = false;
        try {
      on = localStorage.getItem(REMIND_KEY) === "1";
      // Came from the dashboard's "Set my study plan": reminders on from the start.
            // (Only if they've never chosen: switching reminders off is respected.)
      if (localStorage.getItem(REMIND_KEY) === null && new URLSearchParams(window.location.search).get("remind") === "1") {
        on = true;
        localStorage.setItem(REMIND_KEY, "1");
        toast.success("Reminders are on. Add your study hours and we'll email you your plan each morning.");
      }
    } catch {
      /* private mode */
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    if (!on) {
      const { count } = await supabase
        .from("student_learning_schedules")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("email_reminder_enabled", true)
        .gte("scheduled_date", format(new Date(), "yyyy-MM-dd"));
      on = !!count;
    }
    setRemind(on);
  });

  const toggleRemind = async () => {
    const next = !remind;
    setRemind(next);
    try {
      localStorage.setItem(REMIND_KEY, next ? "1" : "0");
    } catch {
      /* private mode */
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase
      .from("student_learning_schedules")
      .update({ email_reminder_enabled: next })
      .eq("user_id", user.id)
      .gte("scheduled_date", format(new Date(), "yyyy-MM-dd"));
    if (error) {
      setRemind(!next);
      return toast.error(`Couldn't change reminders: ${error.message}`);
    }
    toast.success(next ? "Reminders on. We'll email you your plan each morning." : "Reminders off.");
  };
  useLoadWhen(() => fetchDay(selectedDate), selectedDate.getTime());

  const pickDay = (day: Date) => {
    if (isSameDay(day, selectedDate)) return;
    setLoading(true);
    setSelectedDate(day);
  };

  const openNew = () =>
    setDraft({ isBreak: false, course: courses[0] ?? "", module: 1, lesson: 1, time: "09:00", hours: 1 });

  const openEdit = (s: Slot) =>
    setDraft({
      id: s.id,
      isBreak: s.lesson_number === 0,
      course: s.lesson_number === 0 ? courses[0] ?? "" : s.course_title,
      module: s.module_number || 1,
      lesson: s.lesson_number || 1,
      time: s.start_time.slice(0, 5),
      hours: s.duration_hours || 1,
    });

  const saveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.isBreak && !draft.course.trim()) return toast.error("Choose a course.");
    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return toast.error("Please log in again.");
      const row = {
        user_id: user.id,
        course_title: draft.isBreak ? "Break" : draft.course.trim(),
        module_number: draft.isBreak ? 1 : Math.max(1, draft.module),
        lesson_number: draft.isBreak ? 0 : Math.max(1, draft.lesson),
        scheduled_date: format(selectedDate, "yyyy-MM-dd"),
        start_time: `${draft.time}:00`,
                duration_hours: draft.hours,
        email_reminder_enabled: remind,
      };
      const { error } = draft.id
        ? await supabase.from("student_learning_schedules").update(row).eq("id", draft.id)
        : await supabase.from("student_learning_schedules").insert(row);
      if (error) throw error;
      toast.success(draft.id ? "Study hour updated." : "Study hour added.");
      setDraft(null);
      await fetchDay(selectedDate);
    } catch (err) {
      toast.error(`Couldn't save: ${errorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const removeSlot = async (s: Slot) => {
    if (!confirm("Remove this from your plan?")) return;
    const { error } = await supabase.from("student_learning_schedules").delete().eq("id", s.id);
    if (error) return toast.error(`Couldn't remove it: ${error.message}`);
    setSlots((list) => list.filter((x) => x.id !== s.id));
  };

  const toggleDone = async (s: Slot) => {
    const { error } = await supabase
      .from("student_learning_schedules")
      .update({ is_completed: !s.is_completed })
      .eq("id", s.id);
    if (error) return toast.error(`Couldn't update it: ${error.message}`);
    setSlots((list) => list.map((x) => (x.id === s.id ? { ...x, is_completed: !s.is_completed } : x)));
  };

  // 4-hour plan: two study hours, a 2-hour break, two more study hours.
  const applyPlan = async () => {
    if (slots.length > 0) return;
    const course = courses[0];
    if (!course) return toast.error("Start a course first, then plan your study hours.");
    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const date = format(selectedDate, "yyyy-MM-dd");
            const base = { user_id: user.id, scheduled_date: date, email_reminder_enabled: remind };
      const rows = [
        { ...base, course_title: course, module_number: 1, lesson_number: 1, start_time: "08:00:00", duration_hours: 1 },
        { ...base, course_title: course, module_number: 1, lesson_number: 2, start_time: "09:00:00", duration_hours: 1 },
        { ...base, course_title: "Break", module_number: 1, lesson_number: 0, start_time: "10:00:00", duration_hours: 2 },
        { ...base, course_title: course, module_number: 1, lesson_number: 3, start_time: "12:00:00", duration_hours: 1 },
        { ...base, course_title: course, module_number: 1, lesson_number: 4, start_time: "13:00:00", duration_hours: 1 },
      ];
      const { error } = await supabase.from("student_learning_schedules").insert(rows);
      if (error) throw error;
      toast.success("4-hour plan added. Edit any hour to match where you are in the course.");
      await fetchDay(selectedDate);
    } catch (err) {
      toast.error(`Couldn't add the plan: ${errorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const studyHours = slots.filter((s) => s.lesson_number !== 0);
  const doneHours = studyHours.filter((s) => s.is_completed).reduce((t, s) => t + (s.duration_hours || 1), 0);
  const plannedHours = studyHours.reduce((t, s) => t + (s.duration_hours || 1), 0);

  return (
    <div className="w-full bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6 text-left relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-50 pb-4">
        <div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">My study plan</span>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {plannedHours > 0
              ? `${doneHours} of ${plannedHours} study ${plannedHours === 1 ? "hour" : "hours"} done on this day`
              : "Plan your study hours for any day."}
          </p>
        </div>
        <div className="bg-slate-900 text-white font-mono text-xs px-4 py-2 rounded-2xl shadow-inner tracking-wider self-start sm:self-center">
          🕒 <span className="text-[#f2b42c] font-black" suppressHydrationWarning>{currentTime}</span>
        </div>
      </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-purple-50/40 p-4">
        <div>
          <p className="text-sm font-black text-[#512d7c]">📬 Email reminders</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Get your study plan by email each morning, and a gentle nudge if you miss a session.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={remind}
          aria-label="Email reminders"
          onClick={toggleRemind}
          className={`relative h-7 w-12 shrink-0 rounded-full border-0 cursor-pointer transition ${remind ? "bg-[#512d7c]" : "bg-slate-300"}`}
        >
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${remind ? "left-6" : "left-1"}`} />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => setWeekStart(addDays(weekStart, -7))} className="text-xs font-bold text-gray-500 hover:text-[#512d7c] transition bg-gray-50 px-3 py-1.5 rounded-xl border-0 cursor-pointer">◀ Prev week</button>
        <h3 className="font-extrabold text-gray-800 text-sm md:text-base">{format(selectedDate, "eeee, MMMM do, yyyy")}</h3>
        <button onClick={() => setWeekStart(addDays(weekStart, 7))} className="text-xs font-bold text-gray-500 hover:text-[#512d7c] transition bg-gray-50 px-3 py-1.5 rounded-xl border-0 cursor-pointer">Next week ▶</button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => {
          const isSelected = isSameDay(day, selectedDate);
          return (
            <button
              key={day.toString()}
              onClick={() => pickDay(day)}
              className={`flex flex-col items-center justify-center p-3.5 rounded-2xl transition-all border-0 cursor-pointer ${
                isSelected ? "bg-[#512d7c] text-white shadow-xl scale-105" : "bg-slate-50 text-gray-600 hover:bg-slate-100"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">{format(day, "eee")}</span>
              <span className="text-base font-black mt-0.5">{format(day, "d")}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">Study hours</h4>
          <div className="flex flex-wrap gap-2">
            {!loading && slots.length === 0 && (
              <button onClick={applyPlan} disabled={saving} className="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-xl hover:bg-amber-100 transition cursor-pointer disabled:opacity-50">
                ⚡ Use the 4-hour plan
              </button>
            )}
            <button onClick={openNew} className="text-xs font-bold bg-[#512d7c] text-white px-3 py-1.5 rounded-xl hover:bg-[#3f2361] transition border-0 cursor-pointer">
              + Add a study hour
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm font-medium text-gray-400 text-center py-6">Loading your plan…</p>
        ) : slots.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center">
            <p className="text-sm font-bold text-slate-700">Nothing planned for this day yet.</p>
            <p className="text-xs text-slate-500 mt-1">
              Add a study hour, or use the 4-hour plan: two study hours, a two-hour break, then two more.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {slots.map((s) => {
              const isBreak = s.lesson_number === 0;
              return (
                <div key={s.id} className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${isBreak ? "bg-slate-50/60 border-slate-100 border-dashed" : s.is_completed ? "bg-emerald-50/40 border-emerald-100" : "bg-white border-slate-100 shadow-sm"}`}>
                  <div className="flex items-start gap-3.5">
                    <span className="text-xl mt-0.5">{isBreak ? "☕" : s.is_completed ? "✅" : "🎯"}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`text-sm font-bold ${isBreak ? "text-gray-400 font-medium" : "text-gray-800"}`}>
                          {isBreak ? "Break" : `Lesson ${s.lesson_number}`}
                        </p>
                        {!isBreak && (
                          <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-bold">
                            Module {s.module_number}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-400 mt-0.5">{timeRange(s.start_time, s.duration_hours || 1)}</p>
                      {!isBreak && <p className="text-xs text-[#512d7c] font-semibold mt-1 bg-purple-50/50 px-2 py-0.5 rounded-lg inline-block">📖 {s.course_title}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-end self-stretch md:self-center pt-2 md:pt-0 border-t md:border-0 border-slate-50">
                    {!isBreak && (
                      <label className="flex items-center gap-2 cursor-pointer select-none mr-2">
                        <input type="checkbox" checked={s.is_completed} onChange={() => toggleDone(s)} className="rounded border-gray-300 text-[#512d7c] w-4 h-4 cursor-pointer" />
                        <span className="text-xs font-bold text-gray-500">Done</span>
                      </label>
                    )}
                    <button onClick={() => openEdit(s)} className="text-xs font-bold text-[#512d7c] bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-xl border-0 cursor-pointer">Edit</button>
                    <button onClick={() => removeSlot(s)} className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl border-0 cursor-pointer">Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {draft && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={saveDraft} className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl border border-gray-100">
            <h3 className="text-base font-black text-[#512d7c] uppercase tracking-tight border-b pb-2">
              {draft.id ? "Edit study hour" : "Add a study hour"}
            </h3>

            <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer">
              <input type="checkbox" checked={draft.isBreak} onChange={(e) => setDraft({ ...draft, isBreak: e.target.checked })} className="w-4 h-4" />
              This is a break
            </label>

            {!draft.isBreak && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Course</label>
                  {courses.length > 0 ? (
                    <select aria-label="Course" value={draft.course} onChange={(e) => setDraft({ ...draft, course: e.target.value })} className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none focus:border-[#512d7c] bg-white" required>
                      {!courses.includes(draft.course) && draft.course && <option value={draft.course}>{draft.course}</option>}
                      {courses.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <input aria-label="Course" type="text" value={draft.course} onChange={(e) => setDraft({ ...draft, course: e.target.value })} placeholder="Course name" className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none focus:border-[#512d7c]" required />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="student-calendarslider-f1" className="text-xs font-bold text-gray-500 block">Module</label>
                    <input id="student-calendarslider-f1" type="number" value={draft.module} onChange={(e) => setDraft({ ...draft, module: Number(e.target.value) })} className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none" min={1} max={20} required />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="student-calendarslider-f2" className="text-xs font-bold text-gray-500 block">Lesson</label>
                    <input id="student-calendarslider-f2" type="number" value={draft.lesson} onChange={(e) => setDraft({ ...draft, lesson: Number(e.target.value) })} className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none" min={1} max={20} required />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="student-calendarslider-f3" className="text-xs font-bold text-gray-500 block">Start time</label>
                <input id="student-calendarslider-f3" type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none" required />
              </div>
              <div className="space-y-1">
                <label htmlFor="student-calendarslider-f4" className="text-xs font-bold text-gray-500 block">How long</label>
                <select id="student-calendarslider-f4" value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: Number(e.target.value) })} className="w-full text-sm font-semibold border border-gray-200 rounded-xl p-2.5 outline-none bg-white">
                  {[1, 2, 3, 4].map((h) => (
                    <option key={h} value={h}>{h} {h === 1 ? "hour" : "hours"}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-end pt-2">
              <button type="button" onClick={() => setDraft(null)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600 bg-gray-50 rounded-xl border-0 cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-bold bg-[#512d7c] text-white rounded-xl shadow-md border-0 cursor-pointer disabled:opacity-50">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
