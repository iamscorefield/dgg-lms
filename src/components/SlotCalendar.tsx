"use client";

// Month calendar for picking a call day. Only call days (from
// src/lib/assessment.ts) that still have open times can be picked; other days
// are greyed out, and full call days say "Full". Moves month to month.
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ASSESSMENT, lagosDate } from "@/lib/assessment";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function ym(date: string) {
  return date.slice(0, 7); // "2027-01"
}
function addMonths(month: string, n: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default function SlotCalendar({
  slots,
  value,
  onChange,
}: {
  /** Open slot starts (ISO). */
  slots: string[];
  /** Picked day, "YYYY-MM-DD", or "". */
  value: string;
  onChange: (date: string) => void;
}) {
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of slots) {
      const d = lagosDate(s);
      m.set(d, (m.get(d) ?? 0) + 1);
    }
    return m;
  }, [slots]);
  const dates = [...counts.keys()].sort();
  const firstDate = dates[0] ?? ASSESSMENT.firstDay;
  const lastDate = dates[dates.length - 1] ?? firstDate;
  const minMonth = ym(firstDate);
  const maxMonth = ym(lastDate);
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? (value ? ym(value) : minMonth);

  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday-first grid
  const title = first.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];

  const navBtn =
    "h-8 w-8 rounded-lg border border-slate-200 bg-white text-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-50 disabled:opacity-30 disabled:cursor-default";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 select-none">
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          aria-label="Previous month"
          className={navBtn}
          disabled={month <= minMonth}
          onClick={() => setPicked(addMonths(month, -1))}
        >
          <ChevronLeft size={16} />
        </button>
        <p className="text-sm font-black text-[#512d7c]">{title}</p>
        <button
          type="button"
          aria-label="Next month"
          className={navBtn}
          disabled={month >= maxMonth}
          onClick={() => setPicked(addMonths(month, 1))}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEK.map((w) => (
          <span key={w} className="text-[10px] font-bold uppercase text-slate-500 py-1">
            {w}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`b${i}`} />;
          const open = counts.get(d) ?? 0;
          const weekday = new Date(`${d}T12:00:00Z`).getUTCDay();
          const callDay = ASSESSMENT.weekdays.includes(weekday);
          const full = callDay && open === 0 && d >= firstDate && d <= lastDate;
          const selected = d === value;
          const day = Number(d.slice(8));
          return (
            <button
              key={d}
              type="button"
              disabled={!open}
              aria-pressed={selected}
              aria-label={`${new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                timeZone: "UTC",
              })}${open ? `, ${open} times open` : full ? ", fully booked" : ", no calls"}`}
              onClick={() => onChange(d)}
              className={`h-10 sm:h-11 rounded-lg text-xs font-bold flex flex-col items-center justify-center leading-none transition ${
                selected
                  ? "bg-[#512d7c] text-white"
                  : open
                  ? "bg-purple-50 text-[#512d7c] hover:bg-purple-100 cursor-pointer"
                  : "text-slate-300 cursor-default"
              }`}
            >
              {day}
              {full && <span className="text-[8px] font-semibold mt-0.5 text-slate-400">Full</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        Calls are on the highlighted days. Greyed-out days have no calls.
      </p>
    </div>
  );
}
