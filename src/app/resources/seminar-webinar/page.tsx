// /resources/seminar-webinar — DGG Academy seminars and webinars.
// No sessions or recordings are listed until real ones are scheduled or published.
import Link from "next/link";
import { ArrowUpRight, Bell, CalendarDays, Video } from "lucide-react";
import { DGG_WHATSAPP_DIGITS } from "@/lib/onboarding-config";

const YOUTUBE_CHANNEL = "https://www.youtube.com/@dglobalgrowthfield";

export default function SeminarWebinarPage() {
  const notifyHref = `https://wa.me/${DGG_WHATSAPP_DIGITS}?text=${encodeURIComponent(
    "Hello DGG, please let me know about your next seminar or webinar."
  )}`;

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-xs font-black text-[#e0a51a] uppercase tracking-widest rounded-full mb-3">
            🎥 SEMINARS & WEBINARS
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1A0033] tracking-tight leading-tight">Seminars &amp; Webinars</h1>
          <p className="text-sm font-medium text-slate-500 mt-2 leading-relaxed">
            Free sessions from DGG Academy on digital skills, tech careers and growing a business.
          </p>
        </div>

        <section className="grid gap-5 md:grid-cols-2 mb-12">
          <div className="rounded-3xl border border-slate-200 bg-slate-50/40 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-10 w-10 rounded-xl bg-[#512d7c] text-[#f2b42c] flex items-center justify-center">
                <CalendarDays size={20} />
              </span>
              <h2 className="text-lg font-black text-[#1A0033]">Upcoming sessions</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              No session is scheduled right now. New dates are listed here as soon as they are set. Ask us on WhatsApp and
              we&apos;ll tell you when the next one is on.
            </p>
            <a
              href={notifyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-5 py-3 bg-[#f2b42c] hover:bg-[#e0a51a] text-black font-black text-xs uppercase tracking-widest rounded-xl"
            >
              <Bell size={14} /> Tell me about the next one
            </a>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50/40 p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-10 w-10 rounded-xl bg-[#512d7c] text-[#f2b42c] flex items-center justify-center">
                <Video size={20} />
              </span>
              <h2 className="text-lg font-black text-[#1A0033]">Recordings</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Recordings of past sessions will be added here after they are published. Meanwhile, watch DGG videos on our
              YouTube channel.
            </p>
            <a
              href={YOUTUBE_CHANNEL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-5 py-3 border border-[#512d7c] text-[#512d7c] font-black text-xs uppercase tracking-widest rounded-xl"
            >
              DGG on YouTube <ArrowUpRight size={12} />
            </a>
          </div>
        </section>

        <section className="bg-slate-50 border border-slate-200 p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Want a session for your school or team?</h3>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">
              We can talk about running a seminar or webinar for your school, club or organisation.
            </p>
          </div>
          <Link
            href="/contact"
            className="w-full sm:w-auto px-5 py-3.5 bg-[#512d7c] hover:bg-[#3f2261] text-white font-black text-xs uppercase tracking-widest text-center rounded-xl inline-flex items-center justify-center gap-2"
          >
            Contact us <ArrowUpRight size={12} />
          </Link>
        </section>
      </div>
    </div>
  );
}
