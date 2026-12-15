// /resources/lms-guide — how to use the DGG Academy learning platform.
// Written guide that matches how the platform actually works (no placeholder videos).
import Link from "next/link";
import { ArrowUpRight, BookOpen, CheckCircle2, CreditCard, GraduationCap, Lock, MessageSquare, UserPlus } from "lucide-react";

type Step = { icon: React.ReactNode; title: string; points: string[] };

const STEPS: Step[] = [
  {
    icon: <UserPlus size={20} />,
    title: "1. Create your account",
    points: [
      "Go to Sign Up, choose Student, and fill in your details. Use Continue with Google or your email and a password.",
      "If you used email, click the confirmation link we send you, then log in.",
      "Our team reviews new student profiles. Until you are approved you will see a waiting page; you can book a free consultation call from there.",
    ],
  },
  {
    icon: <BookOpen size={20} />,
    title: "2. Choose your courses",
    points: [
      "Free Foundation courses are free: open one and press Start for free.",
      "Prep Track (₦75,000) and Business Training (₦100,000) are one-time packages that open every course in the package.",
      "Advanced career tracks are paid per course and per tier: Basic (modules 1–2), Standard (modules 1–4) or Advance (all 7 modules). Each course page shows its prices.",
    ],
  },
  {
    icon: <CreditCard size={20} />,
    title: "3. Pay securely with Paystack",
    points: [
      "Press the pay button on the course or package. The Paystack checkout opens; pay with any option it offers you.",
      "Access opens as soon as Paystack confirms the payment, usually within a minute. Never pay twice: if it is still locked, refresh or sign out and back in, then contact us with your payment reference.",
      "To upgrade an Advanced course later, choose a higher tier on its course page. You only pay the difference.",
    ],
  },
  {
    icon: <Lock size={20} />,
    title: "4. Learn module by module",
    points: [
      "Open a course from your dashboard. Each module has lessons (read them in the lesson book) and quizzes.",
      "The next module opens when you have read every lesson and passed every quiz in the current one.",
      "The pass mark for each quiz is 80%. You can retake a quiz as many times as you need.",
    ],
  },
  {
    icon: <GraduationCap size={20} />,
    title: "5. Track progress and earn certificates",
    points: [
      "Your dashboard shows each course's progress and what to do next.",
      "Complete all Prep courses, all Business courses, or all 7 modules of an Advanced course to earn that certificate. Our team checks and issues it.",
      "Anyone can confirm a DGG certificate on the Certificate Verification page.",
    ],
  },
];

const TIPS = [
  "Works on any up-to-date browser (Chrome, Edge, Firefox or Safari) on a computer or phone.",
  "Forgot your password? Use the reset option on the Login page.",
  "Turn on two-step verification in your profile for extra security.",
  "Parents: sign up as a Parent to add children to the Teen Programme and pay for them from your dashboard.",
];

export default function LMSGuidePage() {
  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200 text-xs font-black text-[#512d7c] uppercase tracking-widest rounded-full mb-3">
            📘 LMS GUIDE
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1A0033] tracking-tight leading-tight">
            How to use DGG Academy, step by step
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-2 leading-relaxed">
            From creating your account to earning your certificate: everything you need to start learning.
          </p>
        </div>

        <section className="grid gap-5 md:grid-cols-2 mb-12">
          {STEPS.map((s) => (
            <div key={s.title} className="rounded-3xl border border-slate-200 bg-slate-50/40 p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-10 w-10 rounded-xl bg-[#512d7c] text-[#f2b42c] flex items-center justify-center">{s.icon}</span>
                <h2 className="text-lg font-black text-[#1A0033]">{s.title}</h2>
              </div>
              <ul className="space-y-2.5">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2 text-sm text-slate-600 leading-relaxed">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="rounded-3xl bg-[#512d7c] text-white p-6">
            <h2 className="text-lg font-black mb-4 text-[#f2b42c]">Good to know</h2>
            <ul className="space-y-2.5">
              {TIPS.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-purple-50 leading-relaxed">
                  <span aria-hidden>🔹</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-slate-50 border border-slate-200 p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">More questions?</h3>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">
              Read the FAQ, or contact us and we&apos;ll help you get started.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/resources/faq"
              className="px-5 py-3.5 border border-[#512d7c] text-[#512d7c] font-black text-xs uppercase tracking-widest text-center rounded-xl inline-flex items-center justify-center gap-2"
            >
              Read the FAQ <ArrowUpRight size={12} />
            </Link>
            <Link
              href="/contact"
              className="px-5 py-3.5 bg-[#512d7c] hover:bg-[#3f2261] text-white font-black text-xs uppercase tracking-widest text-center rounded-xl inline-flex items-center justify-center gap-2"
            >
              <MessageSquare size={14} /> Contact us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
