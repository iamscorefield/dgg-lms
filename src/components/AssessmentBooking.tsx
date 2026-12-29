"use client";

// Booking card on the pending pages: new students and tutor applicants pick a
// short assessment call from the team's open times and leave a WhatsApp/phone
// number. Times and days come from src/lib/assessment.ts.
import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { useLoadOnMount } from "@/lib/use-load";
import { ASSESSMENT, slotDay, slotLabel, slotTime, validPhone } from "@/lib/assessment";

type Data = {
  allowed: boolean;
  booking: { slot: string; phone: string } | null;
  phone: string;
  slots: string[];
};

function hourLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h > 12 ? h - 12 : h}${m ? `:${String(m).padStart(2, "0")}` : ""}${h >= 12 ? "pm" : "am"}`;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function AssessmentBooking() {
  const [data, setData] = useState<Data | null>(null);
  const [phone, setPhone] = useState("");
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/assessment", { cache: "no-store" }).catch(() => null);
    const json = (res && res.ok ? await res.json().catch(() => null) : null) as Data | null;
    setData(json ?? { allowed: false, booking: null, phone: "", slots: [] });
    if (json) setPhone(json.phone || "");
  }
  useLoadOnMount(load);

  const days = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of data?.slots ?? []) {
      const d = slotDay(s);
      map.set(d, [...(map.get(d) ?? []), s]);
    }
    return [...map.entries()];
  }, [data]);
  const activeDay = day ?? days[0]?.[0] ?? null;
  const times = days.find(([d]) => d === activeDay)?.[1] ?? [];

  if (!data || !data.allowed) return null;

  const booked = data.booking;
  const showPicker = !booked || editing;
  const weekdays = ASSESSMENT.weekdays.map((d) => DAY_NAMES[d]);
  const daysText = `${weekdays.slice(0, -1).join(", ")} and ${weekdays[weekdays.length - 1]}`;
  const firstDay = new Date(`${ASSESSMENT.firstDay}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

  async function save() {
    if (!validPhone(phone)) {
      toast.error("Please enter a valid phone or WhatsApp number.");
      return;
    }
    if (!slot) {
      toast.error("Please pick a time for your call.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot, phone }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(json.error || "Couldn't save your booking. Please try again.");
        if (res.status === 409) await load();
        return;
      }
      toast.success("Your assessment call is booked. Check your email for the details.");
      setEditing(false);
      setSlot(null);
      setDay(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-7 text-left space-y-4">
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 rounded-2xl bg-[#f2b42c] text-[#2f1652] flex items-center justify-center shrink-0">
          <CalendarClock size={20} />
        </span>
        <div className="min-w-0">
          <h2 className="font-black text-base sm:text-lg text-[#512d7c]">Book your assessment call</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Before we approve your account, our team has a short {ASSESSMENT.slotMinutes}-minute call with you to
            get to know you. Pick a time that suits you and we&apos;ll call or WhatsApp you then. Calls run{" "}
            <strong>
              {daysText}, {hourLabel(ASSESSMENT.startMinutes)} to {hourLabel(ASSESSMENT.endMinutes)}
            </strong>{" "}
            (Nigeria time), from {firstDay}.
          </p>
        </div>
      </div>

      {booked && !editing && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-black text-emerald-800">{slotLabel(booked.slot)}</p>
              <p className="text-xs text-emerald-700 mt-0.5">We&apos;ll contact you on {booked.phone}.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setSlot(null);
            }}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            Change time or number
          </button>
        </div>
      )}

      {showPicker && (
        <div className="space-y-4">
          <div>
            <label htmlFor="assess-phone" className="block text-xs font-bold text-slate-700 mb-1.5">
              Phone / WhatsApp number
            </label>
            <div className="relative">
              <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="assess-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0803 123 4567"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#512d7c]/30"
              />
            </div>
          </div>

          {days.length === 0 ? (
            <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3">
              All call times are booked for now. Please check back soon, or leave your number and our team will
              reach out to you.
            </p>
          ) : (
            <>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-1.5">Pick a day</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {days.map(([d, list]) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setDay(d);
                        setSlot(null);
                      }}
                      aria-pressed={d === activeDay}
                      className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        d === activeDay
                          ? "bg-[#512d7c] border-[#512d7c] text-white"
                          : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {d}
                      <span className="block text-[10px] font-semibold opacity-75">{list.length} open</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-1.5">Pick a time (Nigeria time)</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {times.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSlot(t)}
                      aria-pressed={t === slot}
                      className={`px-2 py-2 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        t === slot
                          ? "bg-[#f2b42c] border-[#f2b42c] text-[#2f1652]"
                          : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {slotTime(t)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex flex-wrap gap-2 justify-end">
            {booked && (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setPhone(booked.phone);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Keep my current time
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={saving || !slot}
              className="px-5 py-2.5 rounded-xl bg-[#512d7c] hover:bg-[#3f2361] disabled:opacity-50 text-white text-xs font-black cursor-pointer border-0"
            >
              {saving ? "Booking..." : booked ? "Save new time" : "Book my call"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
