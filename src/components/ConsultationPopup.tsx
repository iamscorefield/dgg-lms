"use client";

// "Book a FREE consultation call" pop-up for the sign-up page.
// Opens once per visitor a few seconds after the page loads, and can be
// reopened any time from the floating button. Saves to /api/consultation.
import { useEffect, useState } from "react";
import { X, Phone, Video, CheckCircle2, PhoneCall } from "lucide-react";
import { ASSESSMENT, callTimeText, lagosDate, slotDay } from "@/lib/assessment";
import SlotCalendar from "@/components/SlotCalendar";
import {
  DGG_WHATSAPP,
  EDUCATION_LEVELS,
  HEARD_FROM,
  SKILL_OPTIONS,
} from "@/lib/onboarding-config";

const SEEN_KEY = "dgg_consultation_popup_seen";
const BOOKED_KEY = "dgg_consultation_booked";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function hourLabel(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h > 12 ? h - 12 : h}${m ? `:${String(m).padStart(2, "0")}` : ""}${h >= 12 ? "pm" : "am"}`;
}
const weekdays = ASSESSMENT.weekdays.map((d) => DAY_NAMES[d]);
/** "Monday, Tuesday and Thursday, 10am to 12:30pm" */
const CALL_HOURS_TEXT = `${weekdays.slice(0, -1).join(", ")} and ${weekdays[weekdays.length - 1]}, ${hourLabel(
  ASSESSMENT.startMinutes
)} to ${hourLabel(ASSESSMENT.endMinutes)}`;


const field =
    // 16px text on phones so iPhones don't zoom in when a box is tapped.
  "w-full px-3.5 py-2.5 sm:px-4 sm:py-3 border border-gray-300 rounded-xl text-black text-base sm:text-sm bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#f2b42c] focus:border-[#f2b42c]";
const label = "block text-xs font-bold text-[#512d7c] mb-1";

export default function ConsultationPopup({
  autoOpenDelayMs = 10000,
  embedded = false,
  onClose,
}: {
  autoOpenDelayMs?: number;
  /** Opened by another component (the course showcase): starts open, no floating button, no auto-open. */
  embedded?: boolean;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(embedded);

  // Embedded copy: tell the parent when it is closed so it can unmount.
  useEffect(() => {
    if (embedded && !open) onClose?.();
  }, [embedded, open, onClose]);
    const [sending, setSending] = useState(false);
  // Open call times (shared with assessment calls); null while loading.
  const [slots, setSlots] = useState<string[] | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    callMethod: "whatsapp_call",
    preferredDate: "",
    preferredTime: "",
    discipline: "",
    educationLevel: "",
    institution: "",
    interestedSkill: "",
    existingSkills: "",
    goals: "",
    heardFrom: "",
    website: "",
  });

  // Auto-opens once per page (home, sign-up) per visitor, and never again
  // after they have booked a call.
  useEffect(() => {
    if (typeof window === "undefined" || embedded) return;
    const pageKey = `${SEEN_KEY}:${window.location.pathname}`;
    if (window.localStorage.getItem(BOOKED_KEY) || window.localStorage.getItem(pageKey)) return;
    const t = window.setTimeout(() => {
      setOpen(true);
      window.localStorage.setItem(pageKey, "1");
    }, autoOpenDelayMs);
    return () => window.clearTimeout(t);
  }, [autoOpenDelayMs, embedded]);

  // Opened on demand: from the course showcase ("Book a free call" fires
  // dgg:open-consultation) or by a link to ?consult=1.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as Window & { __dggConsultationReady?: boolean };
    w.__dggConsultationReady = true;
    const openNow = () => setOpen(true);
    window.addEventListener("dgg:open-consultation", openNow);
    if (new URLSearchParams(window.location.search).get("consult") === "1") openNow();
    return () => {
      w.__dggConsultationReady = false;
      window.removeEventListener("dgg:open-consultation", openNow);
    };
  }, []);

    // Load the open call times each time the form opens.
  useEffect(() => {
    if (!open) return;
    let live = true;
    fetch("/api/consultation/slots", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { slots: [] }))
      .then((d: { slots?: string[] }) => live && setSlots(d.slots ?? []))
      .catch(() => live && setSlots([]));
    return () => {
      live = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    // Stop the page behind from scrolling while the form is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
        e.preventDefault();
    setError(null);
    if (!form.preferredDate || !form.preferredTime) {
      setError("Please pick a day on the calendar and a time for your call.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
            if (!res.ok) {
        if (res.status === 409) {
          // The time was just taken: refresh the list and clear the choice.
          setForm((f) => ({ ...f, preferredTime: "" }));
          fetch("/api/consultation/slots", { cache: "no-store" })
            .then((r) => r.json())
            .then((d: { slots?: string[] }) => setSlots(d.slots ?? []))
            .catch(() => {});
        }
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setDone(true);
      window.localStorage.setItem(BOOKED_KEY, "1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating button, always available */}
      {!open && !embedded && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Book a free call with DGG Academy"
          className="fixed bottom-4 left-4 z-[9970] inline-flex items-center gap-1.5 rounded-full bg-[#512d7c] text-white px-3.5 py-2 text-xs font-bold shadow-lg shadow-[#512d7c]/30 hover:bg-[#3f2160] transition animate-bounce hover:animate-none ring-2 ring-[#f2b42c]/70"
        >
          <PhoneCall size={14} className="text-[#f2b42c]" /> Book a call
        </button>
      )}

      {open && (
        <div
          className="dgg-fade-in fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consult-title"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          {/* A centred card with all its corners showing: about half the screen on phones, taller on laptops. */}
          <div className="dgg-sheet-in relative flex w-full max-w-md sm:max-w-2xl flex-col overflow-hidden bg-white rounded-3xl shadow-2xl max-h-[55dvh] min-h-[340px] sm:max-h-[90vh]">
            <div className="relative shrink-0 bg-gradient-to-br from-[#512d7c] to-[#30164c] text-white px-5 pt-4 pb-3.5 sm:px-6 sm:pt-7 sm:pb-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <X size={18} />
              </button>
              <p className="text-[11px] font-black tracking-widest text-[#f2b42c] uppercase">Free · 15–20 minutes</p>
              <h2 id="consult-title" className="text-lg sm:text-2xl font-extrabold mt-1 pr-10 leading-snug">
                Not sure which course is right for you?
              </h2>
              <p className="hidden sm:block text-sm text-white/80 mt-2">
                Book a <strong>free call</strong> with a DGG Academy advisor. We&apos;ll learn about your goals and recommend
                the best path for you.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">


            {done ? (
                            <div className="p-6 sm:p-8 text-center space-y-3">
                <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
                <h3 className="text-xl font-extrabold text-[#512d7c]">Your call is booked!</h3>
                <p className="text-sm text-gray-600">
                  An advisor will call you at your chosen time. We&apos;ve sent a confirmation to <strong>{form.email}</strong>.
                </p>
                <p className="text-xs text-gray-500">Need to change the time? WhatsApp us on {DGG_WHATSAPP}.</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-2 px-6 py-3 rounded-full bg-[#f2b42c] text-black font-bold hover:bg-[#e0a51a]"
                >
                  Continue to sign up
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="px-4 pt-4 sm:px-6 sm:pt-6 space-y-4 sm:space-y-5">
                {/* honeypot */}
                <input type="text" name="website" value={form.website} onChange={set("website")} className="hidden" tabIndex={-1} autoComplete="off" />

                <div>
                  <p className={label}>How should we call you? *</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { v: "whatsapp_call", t: "WhatsApp call", Icon: Phone },
                      { v: "google_meet", t: "Google Meet", Icon: Video },
                    ].map(({ v, t, Icon }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, callMethod: v }))}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition ${
                          form.callMethod === v ? "border-[#512d7c] bg-purple-50 text-[#512d7c]" : "border-gray-300 text-gray-600"
                        }`}
                      >
                        <Icon size={16} /> {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-name">Full name *</label>
                    <input id="c-name" className={field} value={form.fullName} onChange={set("fullName")} required autoComplete="name" />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-email">Email *</label>
                    <input id="c-email" type="email" className={field} value={form.email} onChange={set("email")} required autoComplete="email" />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-phone">Phone / WhatsApp number *</label>
                    <input id="c-phone" type="tel" className={field} value={form.phone} onChange={set("phone")} required placeholder="+234 ..." autoComplete="tel" />
                  </div>
                                    <p className="sm:col-span-2 text-xs text-gray-600 -mb-1">
                    Calls run {CALL_HOURS_TEXT} (Nigeria time). Each call is about {ASSESSMENT.slotMinutes} minutes.
                  </p>
                  {slots !== null && slots.length === 0 ? (
                    <p className="sm:col-span-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-3">
                      All call times are booked right now. Please WhatsApp us on {DGG_WHATSAPP} and we&apos;ll find you a time.
                    </p>
                  ) : (
                    <>
                                            <div className="sm:col-span-2">
                        <p className={label}>Preferred day *</p>
                        {slots === null ? (
                          <p className="text-sm text-gray-500 py-6 text-center">Loading call times…</p>
                        ) : (
                          <SlotCalendar
                            slots={slots}
                            value={form.preferredDate}
                            onChange={(d) => setForm((f) => ({ ...f, preferredDate: d, preferredTime: "" }))}
                          />
                        )}
                      </div>
                      <div className="sm:col-span-2">
                        <label className={label} htmlFor="c-time">Preferred time (Nigeria time) *</label>
                        <select
                          id="c-time"
                          className={field}
                          value={form.preferredTime}
                          onChange={set("preferredTime")}
                          required
                          disabled={!form.preferredDate}
                        >
                                                    <option value="">
                            {form.preferredDate
                              ? `Choose a time on ${slotDay(`${form.preferredDate}T11:00:00Z`)}`
                              : "Pick a day on the calendar first"}
                          </option>
                          {(slots ?? [])
                            .filter((s) => lagosDate(s) === form.preferredDate)
                            .map((s) => callTimeText(s))
                            .map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-skill">Skill or course you&apos;re interested in *</label>
                    <select id="c-skill" className={field} value={form.interestedSkill} onChange={set("interestedSkill")} required>
                      <option value="">Choose one</option>
                      {SKILL_OPTIONS.map((g) => (
                        <optgroup key={g.group} label={g.group}>
                          {g.items.map((i) => <option key={i}>{i}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={label} htmlFor="c-edu">Level of education *</label>
                    <select id="c-edu" className={field} value={form.educationLevel} onChange={set("educationLevel")} required>
                      <option value="">Choose one</option>
                      {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label} htmlFor="c-disc">Discipline / course of study *</label>
                    <input id="c-disc" className={field} value={form.discipline} onChange={set("discipline")} required placeholder="e.g. Accounting, Biology" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-school">School / institution *</label>
                    <input id="c-school" className={field} value={form.institution} onChange={set("institution")} required placeholder="e.g. University of Lagos" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-skills">Any digital or tech skills you already have? *</label>
                    <textarea id="c-skills" rows={2} className={field} value={form.existingSkills} onChange={set("existingSkills")} required placeholder="e.g. Microsoft Word, Canva, basic HTML… or 'none yet'" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-goals">What do you want to achieve? Any questions for us? *</label>
                    <textarea id="c-goals" rows={2} className={field} value={form.goals} onChange={set("goals")} required placeholder="e.g. I want to get a remote job in 6 months" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={label} htmlFor="c-heard">How did you hear about us? *</label>
                    <select id="c-heard" className={field} value={form.heardFrom} onChange={set("heardFrom")} required>
                      <option value="">Choose one</option>
                      {HEARD_FROM.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </div>
                </div>

                {error && <p className="text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

                {/* Laptops: buttons stay in reach while the form scrolls. Phones: they come at the end of the form. */}
                <div className="sm:sticky sm:bottom-0 flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 bg-white pt-2 sm:pt-4 pb-4 sm:pb-6">
                  <button type="button" onClick={() => setOpen(false)} className="flex-1 py-2.5 sm:py-3 rounded-full border border-gray-300 text-sm sm:text-base text-gray-700 font-semibold hover:bg-gray-50 cursor-pointer">
                    No thanks, continue to sign up
                  </button>
                  <button type="submit" disabled={sending} className="flex-1 py-3 rounded-full bg-[#f2b42c] text-black font-bold hover:bg-[#e0a51a] disabled:opacity-60 cursor-pointer">
                    {sending ? "Booking…" : "Book my free call"}
                  </button>
                </div>
                            </form>
            )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
