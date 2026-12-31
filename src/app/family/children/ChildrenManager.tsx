"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";
import {
  AVATARS,
  AVATAR_EMOJI,
  CONSENT_LABELS,
  GENDER_OPTIONS,
  NIGERIAN_STATES,
  ageFrom,
} from "@/lib/family-shared";
import { DGG_WHATSAPP_DIGITS } from "@/lib/onboarding-config";
import Modal from "@/components/family/Modal";
import Sidebar from "@/components/Sidebar";
import ProgressReports from "@/components/mail/ProgressReports";
import PinInput from "@/components/family/PinInput";

export type ChildView = {
  id: string;
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  ageBand: string;
  gender: string | null;
  school: string | null;
  state: string | null;
  track: string | null;
  interests: string | null;
  username: string;
  avatar: string;
  status: string;
  tutor: string | null;
  courses: { id: number; title: string; pct: number; done: number; total: number }[];
  certificates: { id: string; track: string; date: string; score: number; status: string | null }[];
  upcoming: string[];
  attendance: { attended: number; total: number };
  payments: { id: number; courseId: number; tier: string | null; course: string; status: string | null; reference: string | null; date: string | null }[];
  consents: Record<string, boolean>;
  consentLog: { type: string; granted: boolean; version: string; at: string }[];
};

/** What a parent can buy right now (published Teen Programme courses only). */
export type TeenOffer = {
  prepPrice: number;
  prep: { id: number; title: string }[];
  main: { id: number; title: string; basic: number; standard: number; advance: number }[];
};

export type ParentView = {
  name: string;
  email: string | null;
  phone: string;
  weeklyEmail: boolean;
  requests: { id: number; subject: string; type: string; status: string; at: string }[];
};

const input =
  "w-full px-4 py-3 border border-gray-300 rounded-xl text-black bg-white focus:outline-none focus:ring-2 focus:ring-[#f2b42c]";
const label = "block text-sm font-semibold text-[#512d7c] mb-1";
const btn = "px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition disabled:opacity-60";
const btnMain = `${btn} bg-[#f2b42c] text-black hover:bg-[#e0a51a]`;
const btnLine = `${btn} border border-[#512d7c] text-[#512d7c] hover:bg-[#512d7c]/5`;

const STATUS: Record<string, { text: string; cls: string }> = {
  pending: { text: "Waiting for approval", cls: "bg-amber-100 text-amber-800" },
  active: { text: "Active", cls: "bg-green-100 text-green-800" },
  suspended: { text: "Paused by DGG", cls: "bg-red-100 text-red-800" },
  rejected: { text: "Not approved", cls: "bg-red-100 text-red-800" },
  graduated: { text: "Graduated", cls: "bg-blue-100 text-blue-800" },
};

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "—";
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

type Tab = "overview" | "payments" | "details" | "consents" | "security";

export default function ChildrenManager({
  kids,
  parent,
  tracks,
  offer,
}: {
  kids: ChildView[];
  parent: ParentView;
  tracks: string[];
  offer: TeenOffer;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const verified = useRef(false);

  // Back from Paystack (?paid=1&reference=...): confirm with the server, then refresh.
  useEffect(() => {
    const reference = params.get("reference") || params.get("trxref");
    if (params.get("paid") !== "1" || !reference || verified.current) return;
    verified.current = true;
    (async () => {
      const t = toast.loading("Confirming your payment…");
      const r = await postJson("/api/paystack/verify", { reference });
      toast.dismiss(t);
      if (r.ok) toast.success("Payment confirmed. Your child's courses are open.");
      else toast.error(r.data.error ?? "We couldn't confirm the payment yet. It will show here shortly.");
      router.replace("/family/children");
      router.refresh();
    })();
  }, [params, router]);
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(kids[0]?.id ?? null);
  // Sidebar sections: ?view=payments | settings (default: the children list); ?add=1 opens "Add child".
  const view = params.get("view") === "payments" ? "payments" : params.get("view") === "settings" ? "settings" : "children";
  const showAdd = adding || params.get("add") === "1";
  const closeAdd = () => {
    setAdding(false);
    if (params.get("add")) router.replace("/family/children");
  };
  const title = view === "payments" ? "Payments & fees" : view === "settings" ? "My settings" : "My Children";

  return (
    <div className="flex min-h-screen">
      <Sidebar role="parent" />
      <div className="flex-1 min-w-0 lg:ml-64">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 lg:pt-10 pb-10 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#f2b42c]">DGG ACADEMY · TEEN PROGRAMME</p>
          <h1 className="text-3xl font-extrabold text-[#512d7c]">{title}</h1>
          {parent.name && <p className="text-sm text-gray-600">Parent: {parent.name}</p>}
        </div>
        {view !== "settings" && (
          <button type="button" className={btnMain} onClick={() => setAdding(true)}>
            + Add child
          </button>
        )}
      </header>

      {view === "payments" && <PayBox offer={offer} />}

      {view === "children" && (
        <ProgressReports
          title="My children's progress reports"
          blurb="Sent by the DGG Academy team: each lesson read, video watched and quiz passed. Also in Messages."
        />
      )}

      {view !== "settings" && kids.length === 0 && (
        <section className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <p className="text-gray-700">No children yet. Add your first child to get started.</p>
        </section>
      )}

      {view !== "settings" && kids.map((k) => (
        <ChildCard
          key={`${view}-${k.id}`}
          initialTab={view === "payments" ? "payments" : "overview"}
          kid={k}
          tracks={tracks}
          offer={offer}
          open={openId === k.id}
          onToggle={() => setOpenId(openId === k.id ? null : k.id)}
          onChanged={() => router.refresh()}
        />
      ))}

      {view === "children" && <PayBox offer={offer} />}
      {view === "settings" && <ParentSettings parent={parent} onChanged={() => router.refresh()} />}

      {showAdd && (
        <AddChildModal
          tracks={tracks}
          onClose={closeAdd}
          onDone={() => {
            setAdding(false);
            router.replace("/family/children");
            router.refresh();
          }}
        />
      )}
    </div>
      </div>
    </div>
  );
}

function ChildCard({
  initialTab = "overview",
  kid,
  tracks,
  offer,
  open,
  onToggle,
  onChanged,
}: {
  initialTab?: Tab;
  kid: ChildView;
  tracks: string[];
  offer: TeenOffer;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const st = STATUS[kid.status] ?? { text: kid.status, cls: "bg-gray-100 text-gray-700" };
  const tabs: [Tab, string][] = [
    ["overview", "Progress"],
    ["payments", "Payments"],
    ["details", "Details"],
    ["consents", "Consents"],
    ["security", "PIN & data"],
  ];

  return (
    <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <button type="button" onClick={onToggle} className="w-full flex items-center gap-4 p-5 text-left">
        <span className="h-14 w-14 rounded-xl bg-[#512d7c]/10 flex items-center justify-center text-3xl">
          {AVATAR_EMOJI[kid.avatar] ?? "🦉"}
        </span>
        <span className="flex-1">
          <span className="block text-lg font-bold text-[#512d7c]">
            {kid.firstName} {kid.lastName}
          </span>
          <span className="text-sm text-gray-600">
            Age {kid.age} · username <b>{kid.username}</b>
          </span>
        </span>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${st.cls}`}>{st.text}</span>
        <span className="text-[#512d7c]">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-5">
          {kid.status === "pending" && (
            <p className="text-sm bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900">
              Our team is checking this profile. {kid.firstName} can sign in now, and courses open once approved.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {tabs.map(([t, name]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`${btn} ${tab === t ? "bg-[#512d7c] text-white" : "bg-[#512d7c]/5 text-[#512d7c]"}`}
              >
                {name}
              </button>
            ))}
          </div>
          {tab === "overview" && <Overview kid={kid} />}
          {tab === "payments" && <Payments kid={kid} offer={offer} />}
          {tab === "details" && <DetailsForm kid={kid} tracks={tracks} onChanged={onChanged} />}
          {tab === "consents" && <Consents kid={kid} onChanged={onChanged} />}
          {tab === "security" && <Security kid={kid} onChanged={onChanged} />}
        </div>
      )}
    </section>
  );
}

function Overview({ kid }: { kid: ChildView }) {
  const rate = kid.attendance.total ? Math.round((kid.attendance.attended / kid.attendance.total) * 100) : null;
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="space-y-3">
        <h3 className="font-bold text-[#512d7c]">Courses</h3>
        {kid.courses.length === 0 && <p className="text-sm text-gray-600">Not enrolled in a course yet.</p>}
        {kid.courses.map((c) => (
          <div key={c.id}>
            <div className="flex justify-between text-sm text-gray-800">
              <span>{c.title}</span>
              <span>
                {c.pct}% ({c.done}/{c.total} modules)
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 mt-1">
              <div className="h-2 rounded-full bg-[#512d7c]" style={{ width: `${c.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4 text-sm text-gray-800">
        <div>
          <h3 className="font-bold text-[#512d7c]">Tutor</h3>
          <p>{kid.tutor ?? "Not assigned yet"}</p>
        </div>
        <div>
          <h3 className="font-bold text-[#512d7c]">Attendance</h3>
          <p>
            {rate === null
              ? "No classes yet"
              : `${kid.attendance.attended} of ${kid.attendance.total} past classes attended (${rate}%)`}
          </p>
        </div>
        <div>
          <h3 className="font-bold text-[#512d7c]">Upcoming classes (Nigeria time)</h3>
          {kid.upcoming.length === 0 ? <p>None scheduled</p> : kid.upcoming.map((u) => <p key={u}>{fmtDateTime(u)}</p>)}
        </div>
        <div>
          <h3 className="font-bold text-[#512d7c]">Certificates and grades</h3>
          {kid.certificates.length === 0 ? (
            <p>None yet</p>
          ) : (
            kid.certificates.map((c) => (
              <p key={c.id}>
                {c.track} · average score {c.score}% · {fmtDate(c.date)}{" "}
                <Link href={`/verify/${c.id}`} className="text-[#512d7c] underline" target="_blank">
                  view
                </Link>
              </p>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const TIERS = [
  { key: "basic", name: "Basic", note: "1 live class a week" },
  { key: "standard", name: "Standard", note: "2 live classes a week" },
  { key: "advance", name: "Advance", note: "3 live classes a week" },
] as const;

function Payments({ kid, offer }: { kid: ChildView; offer: TeenOffer }) {
  return (
    <div className="space-y-6">
      <PayForChild kid={kid} offer={offer} />
      <div>
        <h3 className="font-bold text-[#512d7c] mb-2">Payments and receipts</h3>
        <PaymentTable kid={kid} />
      </div>
    </div>
  );
}

function PayForChild({ kid, offer }: { kid: ChildView; offer: TeenOffer }) {
  const [busy, setBusy] = useState(false);
  const [courseId, setCourseId] = useState<number | "">(offer.main[0]?.id ?? "");
  const [tier, setTier] = useState<(typeof TIERS)[number]["key"]>("basic");
  const paidRows = kid.payments.filter((p) => p.status === "paid");
  const paid = new Set(paidRows.map((p) => p.courseId));
  const rank = (t: string | null | undefined) => TIERS.findIndex((x) => x.key === t);
  const prepPaid = offer.prep.length > 0 && offer.prep.every((c) => paid.has(c.id));
  const course = offer.main.find((c) => c.id === courseId);

  if (kid.status !== "active") {
    return <p className="text-sm text-gray-600">You can pay for courses once our team has approved {kid.firstName}&apos;s profile.</p>;
  }
  if (offer.prep.length === 0 && offer.main.length === 0) {
    return <p className="text-sm text-gray-600">Teen courses open soon. We&apos;ll let you know when you can enrol {kid.firstName}.</p>;
  }

  async function pay(body: Record<string, unknown>) {
    setBusy(true);
    const r = await postJson<{ url?: string }>("/api/family/checkout", { childId: kid.id, ...body });
    if (r.ok && r.data.url) {
      window.location.assign(r.data.url); // Paystack checkout, then back to this page
      return;
    }
    setBusy(false);
    toast.error(r.data.error ?? "Could not start the payment.");
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {offer.prep.length > 0 && (
        <div className="rounded-2xl border border-[#512d7c]/15 p-5 space-y-3">
          <p className="text-xs font-bold tracking-widest text-[#f2b42c]">PREP PACKAGE</p>
          <p className="text-2xl font-extrabold text-[#512d7c]">{naira(offer.prepPrice)}</p>
          <p className="text-sm text-gray-700">One payment opens all {offer.prep.length} Prep courses:</p>
          <ul className="text-sm text-gray-700 list-disc pl-5">
            {offer.prep.map((c) => (
              <li key={c.id}>{c.title}</li>
            ))}
          </ul>
          {prepPaid ? (
            <p className="text-sm font-semibold text-green-700">✓ Paid. {kid.firstName} has the Prep package.</p>
          ) : (
            <button type="button" className={btnMain} disabled={busy} onClick={() => pay({ kind: "prep" })}>
              {busy ? "Opening Paystack…" : `Pay ${naira(offer.prepPrice)}`}
            </button>
          )}
        </div>
      )}

      {offer.main.length > 0 && (
        <div className="rounded-2xl border border-[#512d7c]/15 p-5 space-y-3">
          <p className="text-xs font-bold tracking-widest text-[#f2b42c]">MAIN TRACK</p>
          <label className={label} htmlFor={`track-${kid.id}`}>Track</label>
          <select
            id={`track-${kid.id}`}
            className={input}
            value={courseId}
            onChange={(e) => setCourseId(Number(e.target.value))}
          >
            {offer.main.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {paid.has(c.id) ? " (enrolled)" : ""}
              </option>
            ))}
          </select>
          {course && (
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Level">
              {TIERS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="radio"
                  aria-checked={tier === t.key}
                  onClick={() => setTier(t.key)}
                  className={`rounded-xl border p-2 text-center transition ${
                    tier === t.key ? "border-[#512d7c] bg-[#512d7c]/5 ring-2 ring-[#512d7c]/30" : "border-gray-200"
                  }`}
                >
                  <span className="block text-xs font-bold text-[#512d7c] uppercase">{t.name}</span>
                  <span className="block font-extrabold text-sm">{naira(course[t.key])}</span>
                  <span className="block text-[11px] text-gray-600">{t.note}</span>
                </button>
              ))}
            </div>
          )}
          {course && paid.has(course.id) ? (
            (() => {
              const current = paidRows.find((p) => p.courseId === course.id)?.tier ?? null;
              const higher = TIERS.filter((t) => rank(t.key) > rank(current));
              const fee = (t: (typeof TIERS)[number]["key"]) => course[t] - (current && rank(current) >= 0 ? course[current as typeof t] : 0);
              return (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-green-700">
                    ✓ {kid.firstName} is enrolled{current ? ` on ${TIERS[rank(current)]?.name ?? current}` : ""}.
                  </p>
                  {current && rank(current) >= 0 && higher.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {higher.map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          className={btnLine}
                          disabled={busy}
                          onClick={() => pay({ kind: "upgrade", courseId: course.id, tier: t.key })}
                        >
                          {busy ? "Opening Paystack…" : `Upgrade to ${t.name}: pay ${naira(fee(t.key))}`}
                        </button>
                      ))}
                    </div>
                  ) : (
                    current === "advance" && <p className="text-xs text-gray-500">This is the highest level.</p>
                  )}
                  {higher.length > 0 && current && rank(current) >= 0 && (
                    <p className="text-xs text-gray-500">You only pay the difference between the two levels.</p>
                  )}
                </div>
              );
            })()
          ) : (
            course && (
              <button
                type="button"
                className={btnMain}
                disabled={busy}
                onClick={() => pay({ kind: "main", courseId: course.id, tier })}
              >
                {busy ? "Opening Paystack…" : `Pay ${naira(course[tier])}`}
              </button>
            )
          )}
          <p className="text-xs text-gray-500">12 weeks. Every level gets all lessons; the level sets live classes a week.</p>
        </div>
      )}
    </div>
  );
}

function PaymentTable({ kid }: { kid: ChildView }) {
  if (kid.payments.length === 0) return <p className="text-sm text-gray-600">No payments or enrolments yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[#512d7c]">
            <th className="py-2 pr-4">Course</th>
            <th className="py-2 pr-4">Status</th>
            <th className="py-2 pr-4">Reference (receipt)</th>
            <th className="py-2">Date</th>
          </tr>
        </thead>
        <tbody className="text-gray-800">
          {kid.payments.map((p) => (
            <tr key={p.id} className="border-t border-gray-100">
              <td className="py-2 pr-4">
                {p.course}
                {p.tier ? <span className="text-gray-500 capitalize"> · {p.tier}</span> : null}
              </td>
              <td className="py-2 pr-4 capitalize">{p.status ?? "—"}</td>
              <td className="py-2 pr-4 font-mono text-xs">{p.reference ?? "—"}</td>
              <td className="py-2">{fmtDate(p.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Form = {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  school: string;
  state: string;
  track: string;
  interests: string;
  avatar: string;
};

function ChildFields({ f, set, tracks }: { f: Form; set: (p: Partial<Form>) => void; tracks: string[] }) {
  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="c-first">First name</label>
          <input id="c-first" className={input} value={f.firstName} onChange={(e) => set({ firstName: e.target.value })} required maxLength={60} />
        </div>
        <div>
          <label className={label} htmlFor="c-last">Last name</label>
          <input id="c-last" className={input} value={f.lastName} onChange={(e) => set({ lastName: e.target.value })} required maxLength={60} />
          <p className="text-xs text-gray-500 mt-1">Only you and our team see the last name.</p>
        </div>
        <div>
          <label className={label} htmlFor="c-dob">Date of birth</label>
          <input id="c-dob" type="date" className={input} value={f.dob} onChange={(e) => set({ dob: e.target.value })} required />
          {f.dob && <p className="text-xs text-gray-500 mt-1">Age {ageFrom(f.dob)} (programme is for ages 7–17)</p>}
        </div>
        <div>
          <label className={label} htmlFor="c-gender">Gender (optional)</label>
          <select id="c-gender" className={input} value={f.gender} onChange={(e) => set({ gender: e.target.value })}>
            <option value="">Not given</option>
            {GENDER_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="c-school">School (optional)</label>
          <input id="c-school" className={input} value={f.school} onChange={(e) => set({ school: e.target.value })} maxLength={120} />
        </div>
        <div>
          <label className={label} htmlFor="c-state">State</label>
          <select id="c-state" className={input} value={f.state} onChange={(e) => set({ state: e.target.value })} required>
            <option value="">Choose a state</option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="c-track">Track of interest</label>
          <select id="c-track" className={input} value={f.track} onChange={(e) => set({ track: e.target.value })}>
            <option value="">Not sure yet</option>
            {tracks.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="c-int">Interests (optional)</label>
          <input id="c-int" className={input} value={f.interests} onChange={(e) => set({ interests: e.target.value })} maxLength={300} placeholder="e.g. games, drawing, robots" />
        </div>
      </div>
      <div>
        <p className={label}>Avatar</p>
        <div className="flex flex-wrap gap-2">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => set({ avatar: a })}
              aria-label={a}
              className={`h-12 w-12 rounded-xl text-2xl ${f.avatar === a ? "bg-[#f2b42c]" : "bg-[#512d7c]/5"}`}
            >
              {AVATAR_EMOJI[a]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DetailsForm({ kid, tracks, onChanged }: { kid: ChildView; tracks: string[]; onChanged: () => void }) {
  const [f, setF] = useState<Form>({
    firstName: kid.firstName,
    lastName: kid.lastName,
    dob: kid.dob,
    gender: kid.gender ?? "",
    school: kid.school ?? "",
    state: kid.state ?? "",
    track: kid.track ?? "",
    interests: kid.interests ?? "",
    avatar: kid.avatar,
  });
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await postJson(`/api/family/children/${kid.id}`, { ...f, gender: f.gender || null }, "PATCH");
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not save.");
    toast.success("Saved.");
    onChanged();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <ChildFields f={f} set={(p) => setF({ ...f, ...p })} tracks={tracks} />
      <button type="submit" className={btnMain} disabled={busy}>
        {busy ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

function Consents({ kid, onChanged }: { kid: ChildView; onChanged: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);

  async function change(type: string, granted: boolean) {
    setBusy(type);
    const r = await postJson(`/api/family/children/${kid.id}/consents`, { type, granted });
    setBusy(null);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not save.");
    toast.success(granted ? "Consent given." : "Consent withdrawn.");
    onChanged();
  }

  return (
    <div className="space-y-4">
      {Object.entries(CONSENT_LABELS).map(([type, c]) => {
        const on = kid.consents[type] === true;
        return (
          <div key={type} className="flex flex-wrap items-start justify-between gap-3 border border-gray-100 rounded-xl p-4">
            <div className="flex-1 min-w-[220px]">
              <p className="font-semibold text-[#512d7c]">{c.title}</p>
              <p className="text-sm text-gray-700">{c.text}</p>
              {type === "recording" && kid.age < 13 && (
                <p className="text-xs text-gray-500 mt-1">Under 13: classes are not recorded unless you turn this on.</p>
              )}
            </div>
            {c.required ? (
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800">
                Given (needed to take part)
              </span>
            ) : (
              <button
                type="button"
                disabled={busy === type}
                onClick={() => change(type, !on)}
                className={on ? btnLine : btnMain}
              >
                {on ? "Withdraw" : "Give consent"}
              </button>
            )}
          </div>
        );
      })}
      <p className="text-xs text-gray-600">
        To withdraw consent to learning or live classes, remove the child (PIN &amp; data tab). See our{" "}
        <Link href="/safeguarding" className="underline" target="_blank">Child Safeguarding Policy</Link>.
      </p>
      <details className="text-sm">
        <summary className="cursor-pointer text-[#512d7c] font-semibold">Consent history</summary>
        <ul className="mt-2 space-y-1 text-gray-700">
          {kid.consentLog.map((c, i) => (
            <li key={i}>
              {fmtDateTime(c.at)} · {CONSENT_LABELS[c.type]?.title ?? c.type}: {c.granted ? "given" : "not given / withdrawn"} (policy v{c.version})
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Security({ kid, onChanged }: { kid: ChildView; onChanged: () => void }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState("");

  async function resetPin(e: React.FormEvent) {
    e.preventDefault();
    if (pin.length !== 4) return void toast.error("Enter 4 digits.");
    setBusy(true);
    const r = await postJson(`/api/family/children/${kid.id}/pin`, { pin });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not save.");
    setPin("");
    toast.success(`New PIN saved for ${kid.firstName}.`);
  }

  async function request(type: "download" | "deletion") {
    const r = await postJson("/api/family/data-requests", { childId: kid.id, type });
    if (!r.ok) return void toast.error(r.data.error ?? "Could not send.");
    toast.success(r.data.alreadyOpen ? "You already have this request open." : "Request sent. We'll be in touch.");
    onChanged();
  }

  async function remove() {
    const r = await postJson(`/api/family/children/${kid.id}`, {}, "DELETE");
    if (!r.ok) return void toast.error(r.data.error ?? "Could not remove.");
    toast.success(`${kid.firstName} was removed.`);
    onChanged();
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form onSubmit={resetPin} className="space-y-3">
        <h3 className="font-bold text-[#512d7c]">Reset {kid.firstName}&apos;s PIN</h3>
        <PinInput id={`pin-${kid.id}`} value={pin} onChange={setPin} label="New 4-digit PIN" autoFocus={false} />
        <button type="submit" className={btnMain} disabled={busy}>Save new PIN</button>
        <p className="text-xs text-gray-600">This also unlocks the profile after too many wrong tries.</p>
      </form>
      <div className="space-y-3">
        <h3 className="font-bold text-[#512d7c]">Data</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnLine} onClick={() => request("download")}>Request their data</button>
          <button type="button" className={btnLine} onClick={() => request("deletion")}>Request deletion</button>
        </div>
        <h3 className="font-bold text-red-700 pt-2">Remove {kid.firstName}</h3>
        <p className="text-xs text-gray-600">
          Signs {kid.firstName} out at once and asks our team to delete or anonymise their data, as set out in our{" "}
          <Link href="/privacy" className="underline" target="_blank">Privacy Policy</Link>.
        </p>
        <input
                    className={input}
          aria-label={`Type ${kid.firstName} to confirm`}
          placeholder={`Type ${kid.firstName} to confirm`}
          value={confirmRemove}
          onChange={(e) => setConfirmRemove(e.target.value)}
        />
        <button
          type="button"
          className={`${btn} bg-red-600 text-white hover:bg-red-700`}
          disabled={confirmRemove.trim().toLowerCase() !== kid.firstName.toLowerCase()}
          onClick={remove}
        >
          Remove child
        </button>
      </div>
    </div>
  );
}

function PayBox({ offer }: { offer: TeenOffer }) {
  return (
    <section className="bg-white rounded-2xl shadow-sm p-6 space-y-2">
      <h2 className="text-xl font-bold text-[#512d7c]">Pay for courses</h2>
      <p className="text-sm text-gray-700">
        Teen Programme fees: Prep package {naira(offer.prepPrice)} (one payment, all Prep courses). Main track per
        course: Basic ₦26,500, Standard ₦55,000 or Advance ₦100,000 (1, 2 or 3 live classes a week). Only you, the
        parent, can pay, from each child&apos;s Payments tab. Need help? Message us.
      </p>
      <a
        href={`https://wa.me/${DGG_WHATSAPP_DIGITS}?text=${encodeURIComponent("Hello DGG, I'd like to enrol my child in the Teen Programme.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btnMain} inline-block`}
      >
        Message us on WhatsApp
      </a>
    </section>
  );
}

function ParentSettings({ parent, onChanged }: { parent: ParentView; onChanged: () => void }) {
  const [phone, setPhone] = useState(parent.phone);
  const [weekly, setWeekly] = useState(parent.weeklyEmail);
  const [cur, setCur] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await postJson("/api/family/settings", { phone, weeklyProgressEmail: weekly });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not save.");
    toast.success("Settings saved.");
    onChanged();
  }

  async function changePin(e: React.FormEvent) {
    e.preventDefault();
    const r = await postJson("/api/family/pin", { action: "set", currentPin: cur, pin });
    if (!r.ok) return void toast.error(r.data.error ?? "Could not change your PIN.");
    setCur("");
    setPin("");
    toast.success("Parent PIN changed.");
  }

  async function request(type: "download" | "deletion") {
    const r = await postJson("/api/family/data-requests", { type });
    if (!r.ok) return void toast.error(r.data.error ?? "Could not send.");
    toast.success(r.data.alreadyOpen ? "You already have this request open." : "Request sent. We'll be in touch.");
    onChanged();
  }

  return (
    <section className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
      <h2 className="text-xl font-bold text-[#512d7c]">My settings</h2>
      <p className="text-sm text-gray-700">
        {parent.name} · {parent.email}
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={saveSettings} className="space-y-3">
          <div>
            <label className={label} htmlFor="p-phone">Phone number</label>
            <input id="p-phone" className={input} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" />
          </div>
          <label className="flex items-center gap-3 text-sm text-gray-800">
            <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="h-5 w-5 accent-[#512d7c]" />
            Send me a weekly progress email
          </label>
          <button type="submit" className={btnMain} disabled={busy}>Save settings</button>
        </form>
        <form onSubmit={changePin} className="space-y-3">
          <PinInput id="p-cur" value={cur} onChange={setCur} label="Current parent PIN" autoFocus={false} />
          <PinInput id="p-new" value={pin} onChange={setPin} label="New parent PIN" autoFocus={false} />
          <button type="submit" className={btnLine}>Change my PIN</button>
        </form>
      </div>
      <div className="space-y-2">
        <h3 className="font-bold text-[#512d7c]">My data</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnLine} onClick={() => request("download")}>Request my data</button>
          <button type="button" className={btnLine} onClick={() => request("deletion")}>Request account deletion</button>
        </div>
        {parent.requests.length > 0 && (
          <ul className="text-sm text-gray-700 space-y-1">
            {parent.requests.map((r) => (
              <li key={r.id}>
                {fmtDate(r.at)} · {r.subject}: {r.type === "download" ? "copy of data" : "deletion"} — {r.status.replace("_", " ")}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-gray-600">
        Worried about a child&apos;s safety? <ReportLink /> or read our{" "}
        <Link href="/safeguarding" className="underline" target="_blank">Child Safeguarding Policy</Link>.
      </p>
    </section>
  );
}

function ReportLink() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await postJson<{ reference?: number }>("/api/safeguarding/report", { description: text });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not send.");
    toast.success(`Thank you. Reference #${r.data.reference}. Our safeguarding team will follow up.`);
    setText("");
    setOpen(false);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="underline font-semibold text-[#512d7c]">
        Report a concern
      </button>
      {open && (
        <Modal title="Report a concern" onClose={() => setOpen(false)}>
          <form onSubmit={send} className="space-y-3">
            <p className="text-sm text-gray-700">
              Tell us what happened. Only our safeguarding team reads this. If a child is in immediate danger, call
              the police on 112 first.
            </p>
            <textarea className={input} aria-label="What happened" placeholder="What happened, when, and who was involved" rows={5} value={text} onChange={(e) => setText(e.target.value)} required minLength={5} maxLength={4000} />
            <button type="submit" className={btnMain} disabled={busy}>{busy ? "Sending..." : "Send report"}</button>
          </form>
        </Modal>
      )}
    </>
  );
}

function AddChildModal({ tracks, onClose, onDone }: { tracks: string[]; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState<Form>({
    firstName: "",
    lastName: "",
    dob: "",
    gender: "",
    school: "",
    state: "",
    track: "",
    interests: "",
    avatar: "owl",
  });
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [consents, setConsents] = useState({ learning: false, live_classes: false, recording: false, publicity: false });
  const [busy, setBusy] = useState(false);
  const age = f.dob ? ageFrom(f.dob) : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (age !== null && (age < 7 || age > 17)) return void toast.error("The Teen Programme is for ages 7–17.");
    if (pin.length !== 4 || pin !== pin2) return void toast.error("Enter the same 4-digit PIN twice.");
    if (!consents.learning || !consents.live_classes) {
      return void toast.error("Consent to learning and live classes is needed to join.");
    }
    setBusy(true);
    const r = await postJson("/api/family/children", { ...f, gender: f.gender || null, username, pin, consents });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not add your child.");
    toast.success(`${f.firstName} was added. Our team will approve the profile soon.`);
    onDone();
  }

  return (
    <Modal title="Add a child" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <ChildFields f={f} set={(p) => setF({ ...f, ...p })} tracks={tracks} />
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="c-user">Username (for signing in)</label>
            <input
              id="c-user"
              className={input}
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20))}
              required
              minLength={4}
              placeholder="e.g. ada_codes"
            />
            <p className="text-xs text-gray-500 mt-1">4–20 lowercase letters, numbers or _. Avoid the full name.</p>
          </div>
          <PinInput id="c-pin" value={pin} onChange={setPin} label="Child's 4-digit PIN" autoFocus={false} />
          <PinInput id="c-pin2" value={pin2} onChange={setPin2} label="Type it again" autoFocus={false} />
        </div>
        <fieldset className="space-y-3">
          <legend className={label}>Your consent as parent or guardian</legend>
          {Object.entries(CONSENT_LABELS).map(([type, c]) => (
            <label key={type} className="flex items-start gap-3 text-sm text-gray-800">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#512d7c]"
                checked={consents[type as keyof typeof consents]}
                onChange={(e) => setConsents({ ...consents, [type]: e.target.checked })}
              />
              <span>
                <b>{c.title}{c.required ? " (required)" : ""}:</b> {c.text}
                {type === "recording" && age !== null && age < 13 && (
                  <span className="block text-xs text-gray-500">Children under 13 are not recorded unless you tick this.</span>
                )}
              </span>
            </label>
          ))}
          <p className="text-xs text-gray-600">
            You can change the optional ones at any time. See the{" "}
            <Link href="/safeguarding" target="_blank" className="underline">Child Safeguarding Policy</Link>.
          </p>
        </fieldset>
        <button type="submit" className={`${btnMain} w-full py-3`} disabled={busy}>
          {busy ? "Adding..." : "Add child"}
        </button>
      </form>
    </Modal>
  );
}
