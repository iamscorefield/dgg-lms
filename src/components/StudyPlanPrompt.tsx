"use client";
// Pop-up on the student dashboard: "Would you like a study plan?" for students
// with nothing planned from today on. "Set my study plan" opens the Study
// Planner; "Not now" hides it until their next login.
import Link from "next/link";
import { useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";

const KEY = "dgg-study-prompt-seen";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function StudyPlanPrompt() {
    const [show, setShow] = useState(false);
  // Which login this is: the pop-up shows once per sign-in.
  const [login, setLogin] = useState("");

  useLoadOnMount(async () => {
    // Opened from a chat alert: show the chat, ask another time.
    if (new URLSearchParams(window.location.search).has("chat")) return;
    const supabase = createBrowser();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const thisLogin = auth.user.last_sign_in_at ?? "";
    try {
      if (thisLogin && localStorage.getItem(KEY) === thisLogin) return;
    } catch {
      /* private mode: just ask */
    }
    setLogin(thisLogin);
    const { count } = await supabase
      .from("student_learning_schedules")
      .select("id", { count: "exact", head: true })
      .eq("user_id", auth.user.id)
      .gte("scheduled_date", today());
    if (!count) setShow(true);
  });

    const snooze = () => {
    try {
      if (login) localStorage.setItem(KEY, login);
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[9995] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="study-prompt-title">
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 sm:p-7 text-left">
        <button
          type="button"
          onClick={snooze}
          aria-label="Close"
          className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center border-0 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="h-12 w-12 rounded-2xl bg-[#512d7c]/10 text-[#512d7c] flex items-center justify-center">
          <CalendarClock className="h-6 w-6" />
        </div>
        <h2 id="study-prompt-title" className="mt-4 text-xl font-black text-[#512d7c]">
          Would you like a study plan?
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Choose the days and times you&apos;ll study, and switch on reminders. We&apos;ll email you your plan each morning and
          give you a gentle nudge if you miss a session, so you keep moving towards your certificate.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-2">
          <Link
            href="/dashboard/student/schedule?remind=1"
                        onClick={snooze}
            className="flex-1 inline-flex items-center justify-center rounded-xl bg-[#512d7c] px-4 py-3 text-sm font-black text-white hover:bg-[#3f2160] transition"
          >
            Set my study plan
          </Link>
          <button
            type="button"
            onClick={snooze}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
