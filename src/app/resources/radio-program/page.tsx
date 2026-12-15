"use client";
// /resources/radio-program — The Digital Growth Hour on local radio and online.
// Shows only the real weekly shows; the countdown is worked out from their times (WAT, UTC+1).
import { useEffect, useState } from "react";
import { Globe, Hourglass, Radio, RadioTower, ArrowUpRight } from "lucide-react";

type Show = { city: string; station: string; day: string; time: string; weekday: number; startH: number; startM: number };

const SHOWS: Show[] = [
  { city: "Lagos", station: "Top Radio 90.9 FM", day: "Saturdays", time: "11:30 AM – 12:00 PM", weekday: 6, startH: 11, startM: 30 },
  { city: "Abeokuta", station: "Sweet FM 107.1", day: "Thursdays", time: "10:00 AM – 11:00 AM", weekday: 4, startH: 10, startM: 0 },
];
const LIVE_URL = "https://live.dglobalgrowthfield.com";

/** Next start time of a weekly show, as a UTC timestamp (Nigeria is UTC+1 all year). */
function nextStart(show: Show, now: number): number {
  const watNow = new Date(now + 3600_000); // "WAT clock" read with UTC getters
  for (let add = 0; add <= 7; add++) {
    const d = new Date(Date.UTC(watNow.getUTCFullYear(), watNow.getUTCMonth(), watNow.getUTCDate() + add, show.startH, show.startM));
    const startUtc = d.getTime() - 3600_000;
    if (d.getUTCDay() === show.weekday && startUtc > now) return startUtc;
  }
  return now;
}

function useNextShow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, []);
  if (now === null) return null;
  const next = SHOWS.map((s) => ({ show: s, at: nextStart(s, now) })).sort((a, b) => a.at - b.at)[0];
  const left = Math.max(0, next.at - now);
  return {
    show: next.show,
    days: Math.floor(left / 86_400_000),
    hours: Math.floor(left / 3_600_000) % 24,
    minutes: Math.floor(left / 60_000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  };
}

export default function RadioProgramPage() {
  const next = useNextShow();

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-xs font-black text-[#e0a51a] uppercase tracking-widest rounded-full mb-3">
            📻 ON AIR EVERY WEEK
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1A0033] tracking-tight leading-tight">The Digital Growth Hour</h1>
          <p className="text-sm font-medium text-slate-500 mt-2 leading-relaxed">
            Our free weekly radio programme on tech skills, digital careers and growing a business in Nigeria. Hosted by{" "}
            <span className="font-bold text-slate-700">Justina Onyekachi (Joet)</span>. Listen on local radio in Lagos and
            Abeokuta, or stream it live online.
          </p>
        </div>

        <section className="grid gap-5 md:grid-cols-3 mb-12">
          {SHOWS.map((s) => (
            <div key={s.station} className="rounded-3xl border border-slate-200 bg-slate-50/40 p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="h-10 w-10 rounded-xl bg-[#512d7c] text-[#f2b42c] flex items-center justify-center">
                  <RadioTower size={20} />
                </span>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-[#e0a51a]">{s.city}</p>
                  <h2 className="text-lg font-black text-[#1A0033]">{s.station}</h2>
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-700">{s.day}</p>
              <p className="text-sm text-slate-600">{s.time} (Nigeria time)</p>
            </div>
          ))}

          <div className="rounded-3xl bg-linear-to-br from-[#512d7c] to-[#1A0033] text-white p-6 flex flex-col justify-between">
            <div>
              <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-amber-400 mb-2">
                <Hourglass size={12} /> Next show
              </p>
              <p className="text-sm text-purple-100 font-semibold">
                {next ? `${next.show.station}, ${next.show.city}` : "Loading…"}
              </p>
              <div className="grid grid-cols-4 gap-2 my-4 text-center">
                {(["days", "hours", "minutes", "seconds"] as const).map((k) => (
                  <div key={k} className="bg-white/10 p-2 rounded-xl">
                    <span className="block font-black text-lg font-mono">{next ? next[k] : "–"}</span>
                    <span className="text-[9px] uppercase tracking-wider text-purple-300">{k === "minutes" ? "mins" : k === "seconds" ? "secs" : k}</span>
                  </div>
                ))}
              </div>
            </div>
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-[#f2b42c] hover:bg-[#dfa21e] text-black font-black uppercase text-xs tracking-widest text-center rounded-xl flex items-center justify-center gap-2"
            >
              <Globe size={14} /> Listen live online
            </a>
          </div>
        </section>

        <section className="bg-slate-50 border border-slate-200 p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Radio size={18} className="text-[#512d7c]" /> Advertise or be a guest
            </h3>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">
              Want to promote your business on the show, or share your story as a guest? Contact us and we&apos;ll get back to you.
            </p>
          </div>
          <a
            href="/contact"
            className="w-full sm:w-auto px-5 py-3.5 bg-[#512d7c] hover:bg-[#3f2261] text-white font-black text-xs uppercase tracking-widest text-center rounded-xl inline-flex items-center justify-center gap-2"
          >
            Contact us <ArrowUpRight size={12} />
          </a>
        </section>
      </div>
    </div>
  );
}
