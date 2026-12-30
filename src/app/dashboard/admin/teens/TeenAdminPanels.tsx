"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";

export type RequestRow = {
  id: number;
  requestedBy: string;
  subject: string;
  subjectIsTeen: boolean;
  type: string;
  status: string;
  notes: string | null;
  created: string;
};
export type TutorRow = {
  id: string;
  name: string;
  email: string;
  cleared: boolean;
  checkType: string;
  checkedOn: string;
  expiresOn: string;
  notes: string;
  expired: boolean;
};
export type ConcernRow = {
  id: number;
  reporter: string;
  reporterRole: string | null;
  teen: string | null;
  description: string;
  status: string;
  notes: string;
  actionsTaken: string;
  created: string;
};
export type AuditRow = { id: number; at: string; actor: string; action: string; subject: string; details: string };

const btn = "px-3 py-1.5 rounded-full text-xs font-bold disabled:opacity-50";
const box = "bg-white rounded-2xl shadow-sm p-5 space-y-4";
const input = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-black bg-white";
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });

export default function TeenAdminPanels({
  requests,
  tutors,
  concerns,
  openConcerns,
  audit,
}: {
  requests: RequestRow[];
  tutors: TutorRow[];
  concerns: ConcernRow[] | null;
  openConcerns: number;
  audit: AuditRow[];
}) {
  return (
    <>
      <Requests rows={requests} />
      <Tutors rows={tutors} />
      <Safeguarding rows={concerns} openCount={openConcerns} />
      <Audit rows={audit} />
    </>
  );
}

function Requests({ rows }: { rows: RequestRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function act(id: number, action: string) {
    const warn =
      action === "anonymise"
        ? "Anonymise this learner? Their name, school, username and messages are removed for good and the login is closed. This can't be undone."
        : action === "rejected"
        ? "Reject this request?"
        : null;
    if (warn && !window.confirm(warn)) return;
    const notes = action === "rejected" ? window.prompt("Reason (shared with the parent if asked):") ?? "" : undefined;
    setBusy(true);
    const r = await postJson("/api/admin/teens/data-requests", { id, action, notes });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Failed");
    toast.success("Updated");
    router.refresh();
  }

  return (
    <section id="requests" className={box}>
      <h2 className="text-xl font-bold text-[#512d7c]">Data requests</h2>
      <p className="text-xs text-gray-600">
        Download the data and send it to the parent, or anonymise a removed learner. Respond within 30 days (Privacy Policy).
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">No requests.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[#512d7c]">
              <tr>
                <th className="py-2 pr-3">Received</th>
                <th className="py-2 pr-3">From</th>
                <th className="py-2 pr-3">About</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody className="text-gray-800">
              {rows.map((r) => {
                const open = r.status === "open" || r.status === "in_progress";
                return (
                  <tr key={r.id} className="border-t border-gray-100 align-top">
                    <td className="py-2 pr-3 text-xs">{when(r.created)}</td>
                    <td className="py-2 pr-3">{r.requestedBy}</td>
                    <td className="py-2 pr-3">{r.subject}</td>
                    <td className="py-2 pr-3">{r.type === "download" ? "Copy of data" : "Deletion"}</td>
                    <td className="py-2 pr-3">
                      {r.status.replace("_", " ")}
                      {r.notes && <div className="text-xs text-gray-500">{r.notes}</div>}
                    </td>
                    <td className="py-2 space-x-1 space-y-1 whitespace-nowrap">
                      <a href={`/api/admin/teens/data-requests/${r.id}/export`} className={`${btn} inline-block bg-[#512d7c]/10 text-[#512d7c]`}>
                        Download JSON
                      </a>
                      {r.status === "open" && (
                        <button type="button" className={`${btn} bg-blue-100 text-blue-900`} disabled={busy} onClick={() => act(r.id, "in_progress")}>Start</button>
                      )}
                      {open && r.type === "deletion" && r.subjectIsTeen && (
                        <button type="button" className={`${btn} bg-red-600 text-white`} disabled={busy} onClick={() => act(r.id, "anonymise")}>Anonymise</button>
                      )}
                      {open && (
                        <>
                          <button type="button" className={`${btn} bg-green-100 text-green-900`} disabled={busy} onClick={() => act(r.id, "done")}>Mark done</button>
                          <button type="button" className={`${btn} bg-gray-100 text-gray-800`} disabled={busy} onClick={() => act(r.id, "rejected")}>Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Tutors({ rows }: { rows: TutorRow[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<TutorRow | null>(null);
  const [cleared, setCleared] = useState(false);
  const [checkType, setCheckType] = useState("");
  const [checkedOn, setCheckedOn] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  function open(t: TutorRow) {
    setEdit(t);
    setCleared(t.cleared || t.expired);
    setCheckType(t.checkType);
    setCheckedOn(t.checkedOn);
    setExpiresOn(t.expiresOn);
    setNotes(t.notes);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setBusy(true);
    const r = await postJson("/api/admin/teens/clearance", { tutorId: edit.id, cleared, checkType, checkedOn, expiresOn, notes });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Failed");
    toast.success("Saved");
    setEdit(null);
    router.refresh();
  }

  return (
    <section id="tutors" className={box}>
      <h2 className="text-xl font-bold text-[#512d7c]">Tutor safeguarding checks</h2>
      <p className="text-xs text-gray-600">
        Only tutors marked cleared (and not expired) can be assigned to Teen Programme learners or use a teen class channel.
        Required: government ID, two references, Nigeria Police character certificate (renew every 2 years) and child-protection
        training (refresh every 12 months). Set the expiry to whichever runs out first.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[#512d7c]">
            <tr>
              <th className="py-2 pr-3">Tutor</th>
              <th className="py-2 pr-3">Cleared</th>
              <th className="py-2 pr-3">Check</th>
              <th className="py-2 pr-3">Checked</th>
              <th className="py-2 pr-3">Expires</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody className="text-gray-800">
            {rows.map((t) => (
              <tr key={t.id} className="border-t border-gray-100">
                <td className="py-2 pr-3">
                  {t.name}
                  <div className="text-xs text-gray-500">{t.email}</div>
                </td>
                <td className="py-2 pr-3">
                  {t.cleared ? <span className="text-green-700 font-bold">Yes</span> : t.expired ? <span className="text-red-700 font-bold">Expired</span> : "No"}
                </td>
                <td className="py-2 pr-3 text-xs">{t.checkType || "—"}</td>
                <td className="py-2 pr-3 text-xs">{t.checkedOn || "—"}</td>
                <td className="py-2 pr-3 text-xs">{t.expiresOn || "—"}</td>
                <td className="py-2">
                  <button type="button" className={`${btn} bg-[#512d7c]/10 text-[#512d7c]`} onClick={() => open(t)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <form onSubmit={save} className="border border-gray-200 rounded-xl p-4 space-y-3">
          <h3 className="font-bold text-[#512d7c]">{edit.name}</h3>
          <label className="flex items-center gap-2 text-sm text-gray-800">
            <input type="checkbox" checked={cleared} onChange={(e) => setCleared(e.target.checked)} className="h-5 w-5 accent-[#512d7c]" />
            Cleared to work with under-18s
          </label>
          <div className="grid sm:grid-cols-3 gap-3">
            <input className={input} aria-label="Check type" placeholder="Check type (e.g. police report)" value={checkType} onChange={(e) => setCheckType(e.target.value)} />
            <label className="text-xs text-gray-600">Checked on<input type="date" className={input} value={checkedOn} onChange={(e) => setCheckedOn(e.target.value)} /></label>
            <label className="text-xs text-gray-600">Expires on<input type="date" className={input} value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} /></label>
          </div>
          <textarea className={input} rows={2} aria-label="Notes" placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex gap-2">
            <button type="submit" className={`${btn} bg-[#f2b42c] text-black`} disabled={busy}>Save</button>
            <button type="button" className={`${btn} bg-gray-100 text-gray-800`} onClick={() => setEdit(null)}>Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

function Safeguarding({ rows, openCount }: { rows: ConcernRow[] | null; openCount: number }) {
  return (
    <section id="safeguarding" className={`${box} border border-red-100`}>
      <h2 className="text-xl font-bold text-[#512d7c]">Safeguarding concerns</h2>
      {rows === null ? (
        <p className="text-sm text-gray-700">
          {openCount} open. Only the Designated Safeguarding Lead can read and manage concerns. Ask the DGG owner to give a
          safeguarding lead this permission.
        </p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500">No concerns reported.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((c) => <Concern key={c.id} c={c} />)}
        </div>
      )}
    </section>
  );
}

function Concern({ c }: { c: ConcernRow }) {
  const router = useRouter();
  const [status, setStatus] = useState(c.status);
  const [notes, setNotes] = useState(c.notes);
  const [actions, setActions] = useState(c.actionsTaken);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const r = await postJson("/api/admin/safeguarding", { id: c.id, status, notes, actionsTaken: actions });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Failed");
    toast.success("Saved");
    router.refresh();
  }

  return (
    <details className="border border-gray-200 rounded-xl p-4" open={c.status !== "closed"}>
      <summary className="cursor-pointer text-sm">
        <b>#{c.id}</b> · {when(c.created)} · <span className="capitalize">{c.status.replace("_", " ")}</span> · from {c.reporter}
        {c.teen && <> · about {c.teen}</>}
      </summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm text-gray-900 whitespace-pre-wrap bg-red-50 rounded-lg p-3">{c.description}</p>
        <div className="grid md:grid-cols-2 gap-3">
          <label className="text-xs text-gray-600">Case notes<textarea className={input} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          <label className="text-xs text-gray-600">Actions taken<textarea className={input} rows={3} value={actions} onChange={(e) => setActions(e.target.value)} /></label>
        </div>
        <div className="flex items-center gap-2">
          <select aria-label="Case status" className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white text-black" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Open</option>
            <option value="in_review">In review</option>
            <option value="closed">Closed</option>
          </select>
          <button type="button" className={`${btn} bg-[#f2b42c] text-black`} disabled={busy} onClick={save}>Save</button>
        </div>
      </div>
    </details>
  );
}

function Audit({ rows }: { rows: AuditRow[] }) {
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => !q || `${r.actor} ${r.action} ${r.subject}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className={box}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-[#512d7c]">Audit log</h2>
        <input aria-label="Filter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" className="border border-gray-300 rounded-full px-3 py-1.5 text-sm text-black" />
      </div>
      {shown.length === 0 ? (
        <p className="text-sm text-gray-500">Nothing yet.</p>
      ) : (
        <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-[#512d7c] sticky top-0 bg-white">
              <tr>
                <th className="py-2 pr-3">When</th>
                <th className="py-2 pr-3">Who</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">About</th>
                <th className="py-2">Details</th>
              </tr>
            </thead>
            <tbody className="text-gray-800">
              {shown.map((r) => (
                <tr key={r.id} className="border-t border-gray-100 align-top">
                  <td className="py-1.5 pr-3 whitespace-nowrap">{when(r.at)}</td>
                  <td className="py-1.5 pr-3">{r.actor}</td>
                  <td className="py-1.5 pr-3 font-mono">{r.action}</td>
                  <td className="py-1.5 pr-3">{r.subject}</td>
                  <td className="py-1.5 font-mono text-gray-500 break-all">{r.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
