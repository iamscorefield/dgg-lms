// Landing page: Teen Programme for parents (ages 7–17).
// Prices match the live teen checkout (src/lib/payments.ts); update both together.
const STEPS = [
  {
    n: "1",
    title: "Create your parent account",
    text: "Sign up as a Parent with your email and phone number. You agree to our policies once, for your family.",
  },
  {
    n: "2",
    title: "Add your child",
    text: "Add each child with their first name, track of interest and a username plus 4-digit PIN. Your child signs in with these, no email needed.",
  },
  {
    n: "3",
    title: "Enrol and follow their progress",
    text: "Pick a course and pay safely with Paystack. You see their classes, grades, certificates and receipts in one place.",
  },
];

const LEVELS = [
  { name: "Free", price: "₦0", note: "Starter courses to try the programme" },
  { name: "Prep", price: "₦55,000", note: "One payment for all 4 Prep courses" },
  { name: "Main · Basic", price: "₦26,500", note: "1 live class a week" },
  { name: "Main · Standard", price: "₦55,000", note: "2 live classes a week" },
  { name: "Main · Advance", price: "₦100,000", note: "3 live classes a week" },
];

const SAFETY = [
  "Only you and our team see your child's last name",
  "Children under 13 are not recorded in class unless you allow it",
  "Vetted tutors who follow our Child Safeguarding Policy",
  "Reset your child's PIN or request their data anytime",
];

export default function ParentsSection() {
  return (
    <section id="parents" className="py-20 bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#f2b42c]/15 text-[#512d7c] border border-[#f2b42c]/40">
            For Parents · Teen Programme
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-black text-[#512d7c] tracking-tight">
            Enrol your child in tech skills, the safe way
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            For children aged 7–17. You create one parent account, add each child, choose their
            course and follow every step of their learning.
          </p>
        </div>

        <div data-swipe="down" className="dgg-swipe grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="h-10 w-10 rounded-full bg-[#512d7c] text-[#f2b42c] font-black flex items-center justify-center">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-black text-[#512d7c]">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 p-6">
            <h3 className="text-lg font-black text-[#512d7c]">Courses and fees</h3>
            <p className="text-xs text-slate-500 mt-1">
              One-time payment per course. Move up a level anytime and pay only the difference.
            </p>
            <ul className="mt-4 divide-y divide-slate-100">
              {LEVELS.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-4 py-2.5">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{l.name}</p>
                    <p className="text-xs text-slate-500">{l.note}</p>
                  </div>
                  <span className="text-sm font-black text-[#512d7c] whitespace-nowrap">{l.price}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#512d7c] text-white p-6 flex flex-col">
            <h3 className="text-lg font-black text-[#f2b42c]">Your child&apos;s safety comes first</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SAFETY.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="text-[#f2b42c]">✔</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6 flex flex-wrap gap-3">
              <a
                href="/signup?role=parent"
                className="px-6 py-3 bg-[#f2b42c] text-[#512d7c] font-black text-xs uppercase tracking-widest rounded-xl hover:bg-[#e0a324] transition-all"
              >
                Sign up as a parent
              </a>
              <a
                href="/safeguarding"
                className="px-6 py-3 border-2 border-white/70 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white hover:text-[#512d7c] transition-all"
              >
                Safeguarding policy
              </a>
            </div>
            <p className="mt-4 text-xs text-white/70">
              Your child already has a username and PIN?{" "}
              <a href="/teen-login" className="underline text-white">
                Teen sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
