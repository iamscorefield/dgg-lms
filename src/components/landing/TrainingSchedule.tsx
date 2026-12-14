"use client";

import React, { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

// Next Internship Batch Date: January 11, 2027 (00:00 WAT)
const INTERNSHIP_TARGET = new Date("2027-01-11T00:00:00+01:00");

function getNextEndOfFebruary(now: Date): Date {
  // End of February (Feb 28/29 at 11:59 PM) for the current or upcoming year
  const currentYear = now.getFullYear();
  const thisYearFebEnd = new Date(currentYear, 2, 0, 23, 59, 59);
  if (now <= thisYearFebEnd) {
    return thisYearFebEnd;
  }
  return new Date(currentYear + 1, 2, 0, 23, 59, 59);
}

function calculateTimeLeft(target: Date, now: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / 1000 / 60) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function CountdownStrip({
  label,
  timeLeft,
  accent,
}: {
  label: string;
  timeLeft: TimeLeft | null;
  accent: "purple" | "gold";
}) {
  // Date passed (or none set): hide the timer instead of showing 00s.
  if (
    !timeLeft ||
    timeLeft.days + timeLeft.hours + timeLeft.minutes + timeLeft.seconds === 0
  ) {
    return null;
  }

  const boxClass =
    accent === "purple"
      ? "bg-[#512d7c] text-white"
      : "bg-[#f2b42c] text-[#512d7c]";

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-2.5">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
        {label}
      </p>
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          { unit: "Days", val: timeLeft.days },
          { unit: "Hrs", val: timeLeft.hours },
          { unit: "Min", val: timeLeft.minutes },
          { unit: "Sec", val: timeLeft.seconds },
        ].map((item) => (
          <div key={item.unit} className={`rounded-xl py-2 px-1 ${boxClass}`}>
            <div
              className="text-base sm:text-lg font-black leading-none tabular-nums"
              suppressHydrationWarning
            >
              {String(item.val).padStart(2, "0")}
            </div>
            <div className="text-[9px] font-bold uppercase tracking-wider opacity-85 mt-1">
              {item.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TrainingSchedule() {
  // Computed on first render (server too), so the page HTML shows the real
  // countdown instead of 00s; the interval below keeps it ticking.
  const [internshipCountdown, setInternshipCountdown] = useState<TimeLeft>(
    () => calculateTimeLeft(INTERNSHIP_TARGET, new Date())
  );
  const [volunteerCountdown, setVolunteerCountdown] = useState<TimeLeft>(() => {
    const now = new Date();
    return calculateTimeLeft(getNextEndOfFebruary(now), now);
  });

  useEffect(() => {
    const updateTimers = () => {
      const now = new Date();
      setInternshipCountdown(calculateTimeLeft(INTERNSHIP_TARGET, now));
      setVolunteerCountdown(
        calculateTimeLeft(getNextEndOfFebruary(now), now)
      );
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="pt-0 pb-24 bg-white relative overflow-hidden mt-0 border-t-0"
      id="cohort-schedules"
    >
      {/* Background Decorative Radial Accent */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#512d7c]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        {/* Modern Section Title Architecture */}
        <div className="text-center max-w-3xl mx-auto mb-16 pt-8">
          <span className="inline-block px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#512d7c]/5 text-[#512d7c] border border-[#512d7c]/10 mb-4">
            Practical Experience Pathways
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#512d7c] tracking-tight leading-none mb-4">
            Internship &amp; Volunteer Cohorts
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Gain hands-on delivery experience on live DGG Academy
            initiatives. Reserve your spot for the next internship batch or
            apply to join our upcoming volunteer cohort.
          </p>
        </div>

        {/* TWO-COLUMN INTERNSHIP & VOLUNTEER CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* CARD 1: INTERNSHIP */}
          <div className="bg-slate-50/70 border border-slate-200/80 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-slate-200/40 rounded-bl-[4rem] pointer-events-none" />

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase bg-[#512d7c] text-white">
                  Internship Track
                </span>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-amber-600 tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#f2b42c] animate-pulse" />
                  Registration Open
                </div>
              </div>

              <div className="border-b border-slate-200/60 pb-4">
                <h3 className="text-2xl font-black text-[#512d7c] tracking-tight mb-1">
                  Starts January 11, 2027
                </h3>
                <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  🗓️ Hybrid Masterclasses &amp; Project Tracks{" "}
                  <span className="text-slate-400 font-medium">
                    (Limited Cohort Seats)
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-black text-[#512d7c] uppercase tracking-wide">
                  Supervised Product, Tech &amp; Operations Placement
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-500 font-medium">
                  Work alongside DGG track leads on real client builds, internal
                  systems, compliance workflows, and sprint reviews—lock down
                  your candidate profile before the portal cuts off.
                </p>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <CountdownStrip
                label="Next Internship Batch Starts: Jan 11, 2027"
                timeLeft={internshipCountdown}
                accent="purple"
              />

              <a
                href="https://apply.dglobalgrowthfield.com/internship/"
                onClick={() => track("internship_click")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center py-3.5 bg-white hover:bg-[#512d7c] border border-slate-200 text-slate-800 hover:text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-2xs cursor-pointer"
              >
                Apply &amp; Reserve Internship Seat →
              </a>
            </div>
          </div>

          {/* CARD 2: VOLUNTEER */}
          <div className="bg-slate-50/70 border border-slate-200/80 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-slate-200/40 rounded-bl-[4rem] pointer-events-none" />

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase bg-[#f2b42c] text-[#512d7c]">
                  Volunteer Network
                </span>
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-600 tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Applications Always Open
                </div>
              </div>

              <div className="border-b border-slate-200/60 pb-4">
                <h3 className="text-2xl font-black text-[#512d7c] tracking-tight mb-1">
                  Next Batch: End of February
                </h3>
                <p className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  🗓️ Rolling Applications{" "}
                  <span className="text-slate-400 font-medium">
                    (New Application Batch Opens Feb 28)
                  </span>
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-black text-[#512d7c] uppercase tracking-wide">
                  Open Applications • Batch Deployment by Cycle
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-500 font-medium">
                  Volunteer applications stay open year-round. New volunteer
                  application batches open at the end of February and across
                  subsequent cycles based on active community and project
                  slots.
                </p>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <CountdownStrip
                label="New Volunteer Application Batch: End of Feb"
                timeLeft={volunteerCountdown}
                accent="gold"
              />

              <a
                href="https://apply.dglobalgrowthfield.com/Volunteer/"
                onClick={() => track("volunteer_click")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center py-3.5 bg-white hover:bg-[#512d7c] border border-slate-200 text-slate-800 hover:text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-2xs cursor-pointer"
              >
                Apply as a Volunteer →
              </a>
            </div>
          </div>
        </div>

        {/* Footnote Lifecycle Notice */}
        <div className="mt-8 max-w-2xl mx-auto bg-amber-50/50 border border-amber-200/40 p-4 rounded-2xl flex items-center gap-3 text-left">
          <span className="text-xl">💡</span>
          <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed font-medium italic">
            <strong>Batch Placement Notice:</strong> The next structured
            internship batch commences January 11, 2027, while volunteer
            applications remain open continuously with the next application
            batch opening at the end of February.
          </p>
        </div>
      </div>
    </section>
  );
}