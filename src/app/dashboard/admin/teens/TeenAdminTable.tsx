"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";

export type TeenRow = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  dob: string;
  age: number;
  band: string;
  gender: string | null;
  school: string | null;
  state: string | null;
  track: string | null;
  status: string;
  created: string;
  parent: string;
  parentEmail: string;
  parentPhone: string;
  consents: Record<string, boolean>;
  consentLog: { type: string; granted: boolean; version: string; at: string }[];
  enrolments: { id: number; courseId: number; course: string; status: string | null; tutorId: string | null; tutorName: string | null }[];
};

const btn = "px-3 py-1.5 rounded-full text-xs font-bold disabled:opacity-50";
const sel = "border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white text-black";
const BANDS = ["7–9", "10–12", "13–15", "16–17"];
const STATUSES = ["pending", "active", "suspended", "rejected", "graduated"];

function csvCell(v: unknown) {
  const s = String(v ?? "");
  // Neutralise spreadsheet formulas and quote everything.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function TeenAdminTable({
  rows,
  courses,
  clearedTutors,
}: {
  rows: TeenRow[];
  courses: { id: number; title: string }[];
  clearedTutors: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [band, setBand] = useState("");
  const [state, setState] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pickCourse, setPickCourse] = useState("");
  const [pickTutor, setPickTutor] = useState<Record<number, string>>({});

  const states = useMemo(() => Array.from(new Set(rows.map((r) => r.state).filter(Boolean))).sort() as string[], [rows]);
  const shown = rows.filter((r) => {
    const hay = `${r.firstName} ${r.lastName} ${r.username} ${r.parent} ${r.parentEmail} ${r.parentPhone} ${r.school ?? ""} ${r.track ?? ""}`.toLowerCase();
    return (
      (!q || hay.includes(q.toLowerCase())) &&
      (!status || r.status === status) &&
      (!band || r.band === band) &&
      (!state || r.state === state)
    );
  });

  async function act(teenId: string, action: string, extra: Record<string, unknown> = {}) {
    if (["reject", "suspend", "remove_course", "end_tutor"].includes(action) && !window.confirm("Are you sure?")) return;
    setBusy(true);
    const r = await postJson("/api/admin/teens", { teenId, action, ...extra });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Failed");
    toast.success("Done");
    router.refresh();
  }

  function exportCsv() {
    const head = ["First name", "Last name", "Username", "Date of birth", "Age", "Age band", "Gender", "School", "State", "Track", "Status", "Courses", "Parent", "Parent email", "Parent phone", "Recording consent", "Publicity consent", "Joined"];
    const lines = shown.map((r) =>
      [
        r.firstName, r.lastName, r.username, r.dob, r.age, r.band, r.gender, r.school, r.state, r.track, r.status,
        r.enrolments.map((e) => e.course).join("; "), r.parent, r.parentEmail, r.parentPhone,
        r.consents.recording ? "yes" : "no", r.consents.publicity ? "yes" : "no", r.created.slice(0, 10),
      ].map(csvCell).join(",")
    );
    const blob = new Blob(["﻿" + [head.map(csvCell).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `teen-programme-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
                    aria-label="Search teens"
          placeholder="Search name, username, parent, phone, school…"
          className="flex-1 min-w-[220px] border border-gray-300 rounded-full px-4 py-2 text-sm text-black bg-white"
        />
        <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={sel} value={band} onChange={(e) => setBand(e.target.value)} aria-label="Age band">
          <option value="">All ages</option>
          {BANDS.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select className={sel} value={state} onChange={(e) => setState(e.target.value)} aria-label="State">
          <option value="">All states</option>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="button" onClick={exportCsv} className={`${btn} bg-[#512d7c] text-white`}>
          Export CSV ({shown.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="text-gray-600">No learners match.</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#512d7c] text-white text-left">
              <tr>
                <th className="p-3">Learner</th>
                <th className="p-3">Age</th>
                <th className="p-3">Parent</th>
                <th className="p-3">Status</th>
                <th className="p-3">Courses</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="text-gray-800">
              {shown.map((r) => (
                <FragmentRow key={r.id}>
                  <tr className="border-t border-gray-100 align-top">
                    <td className="p-3">
                      <b>{r.firstName} {r.lastName}</b>
                      <div className="text-xs text-gray-500">@{r.username} · {r.state ?? "—"}</div>
                    </td>
                    <td className="p-3">
                      {r.age} <span className="text-xs text-gray-500">({r.band})</span>
                    </td>
                    <td className="p-3">
                      {r.parent}
                      <div className="text-xs text-gray-500">{r.parentEmail}</div>
                      <div className="text-xs text-gray-500">{r.parentPhone}</div>
                    </td>
                    <td className="p-3 capitalize">{r.status}</td>
                    <td className="p-3 text-xs">{r.enrolments.length ? r.enrolments.map((e) => e.course).join(", ") : <span className="text-gray-400">none</span>}</td>
                    <td className="p-3 whitespace-nowrap space-x-1">
                      {r.status === "pending" && (
                        <>
                          <button type="button" className={`${btn} bg-green-600 text-white`} disabled={busy} onClick={() => act(r.id, "approve")}>Approve</button>
                          <button type="button" className={`${btn} bg-red-600 text-white`} disabled={busy} onClick={() => act(r.id, "reject")}>Reject</button>
                        </>
                      )}
                      <button type="button" className={`${btn} bg-[#512d7c]/10 text-[#512d7c]`} onClick={() => setOpenId(openId === r.id ? null : r.id)}>
                        {openId === r.id ? "Close" : "Manage"}
                      </button>
                    </td>
                  </tr>
                  {openId === r.id && (
                    <tr className="bg-[#f8f5fc]">
                      <td colSpan={6} className="p-4">
                        <div className="grid lg:grid-cols-3 gap-6">
                          <div className="space-y-2 text-xs text-gray-700">
                            <h3 className="font-bold text-[#512d7c] text-sm">Details</h3>
                            <p>Date of birth: {r.dob}</p>
                            <p>Gender: {r.gender ?? "—"} · School: {r.school ?? "—"}</p>
                            <p>Track: {r.track ?? "—"}</p>
                            <p>Joined: {r.created.slice(0, 10)}</p>
                            <div className="flex flex-wrap gap-1 pt-2">
                              {r.status === "active" && (
                                <button type="button" className={`${btn} bg-red-100 text-red-800`} disabled={busy} onClick={() => act(r.id, "suspend")}>Suspend</button>
                              )}
                              {(r.status === "suspended" || r.status === "rejected") && (
                                <button type="button" className={`${btn} bg-green-100 text-green-800`} disabled={busy} onClick={() => act(r.id, "activate")}>Reactivate</button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3 text-xs">
                            <h3 className="font-bold text-[#512d7c] text-sm">Courses and tutors</h3>
                            {r.enrolments.length === 0 && <p className="text-gray-500">No courses yet.</p>}
                            {r.enrolments.map((e) => (
                              <div key={e.id} className="bg-white rounded-xl p-3 space-y-2 border border-gray-100">
                                <div className="flex justify-between gap-2">
                                  <b className="text-gray-900">{e.course}</b>
                                  <button type="button" className="text-red-700 underline" disabled={busy} onClick={() => act(r.id, "remove_course", { courseId: e.courseId })}>remove</button>
                                </div>
                                <p className="text-gray-600">
                                  Tutor: {e.tutorName ?? "none"}{" "}
                                  {e.tutorId && (
                                    <button type="button" className="text-red-700 underline" disabled={busy} onClick={() => act(r.id, "end_tutor", { enrollmentId: e.id })}>unassign</button>
                                  )}
                                </p>
                                <div className="flex gap-1">
                                  <select aria-label="Pick a tutor" className={sel} value={pickTutor[e.id] ?? ""} onChange={(ev) => setPickTutor({ ...pickTutor, [e.id]: ev.target.value })}>
                                    <option value="">{clearedTutors.length ? "Cleared tutor…" : "No cleared tutors yet"}</option>
                                    {clearedTutors.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                  </select>
                                  <button
                                    type="button"
                                    className={`${btn} bg-[#512d7c] text-white`}
                                    disabled={busy || !pickTutor[e.id]}
                                    onClick={() => act(r.id, "assign_tutor", { enrollmentId: e.id, tutorId: pickTutor[e.id] })}
                                  >
                                    Assign
                                  </button>
                                </div>
                                <Link href={`/dashboard/admin/teens/class/${e.courseId}`} className="text-[#512d7c] underline">View class channel</Link>
                              </div>
                            ))}
                            {r.status === "active" ? (
                              <div className="flex gap-1">
                                <select aria-label="Pick a class" className={sel} value={pickCourse} onChange={(e) => setPickCourse(e.target.value)}>
                                  <option value="">Add a course…</option>
                                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                                <button type="button" className={`${btn} bg-[#512d7c] text-white`} disabled={busy || !pickCourse} onClick={() => act(r.id, "assign_course", { courseId: Number(pickCourse) })}>
                                  Add
                                </button>
                              </div>
                            ) : (
                              <p className="text-gray-500">Approve the learner to add courses.</p>
                            )}
                          </div>

                          <div className="space-y-2 text-xs text-gray-700">
                            <h3 className="font-bold text-[#512d7c] text-sm">Consents (latest first)</h3>
                            <p>
                              Now: learning {r.consents.learning ? "✓" : "✗"} · live classes {r.consents.live_classes ? "✓" : "✗"} · recording{" "}
                              {r.consents.recording ? "✓" : "✗"} · publicity {r.consents.publicity ? "✓" : "✗"}
                            </p>
                            <ul className="max-h-48 overflow-y-auto space-y-1">
                              {r.consentLog.map((c, i) => (
                                <li key={i}>
                                  {new Date(c.at).toLocaleString("en-GB", { timeZone: "Africa/Lagos" })} · {c.type}: {c.granted ? "given" : "not given"} (v{c.version})
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </FragmentRow>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
