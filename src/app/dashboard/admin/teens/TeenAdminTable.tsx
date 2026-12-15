"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";

export type TeenRow = {
  id: string;
  name: string;
  username: string;
  dob: string;
  age: number;
  band: string;
  state: string | null;
  track: string | null;
  status: string;
  created: string;
  parent: string;
  parentEmail: string;
  parentPhone: string;
  courses: string[];
};

const btn = "px-3 py-1.5 rounded-full text-xs font-bold disabled:opacity-50";

export default function TeenAdminTable({ rows, courses }: { rows: TeenRow[]; courses: { id: number; title: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [pick, setPick] = useState<Record<string, string>>({});

  async function act(teenId: string, action: string, extra: Record<string, unknown> = {}) {
    if ((action === "reject" || action === "suspend") && !window.confirm(`Really ${action} this profile?`)) return;
    setBusy(teenId);
    const r = await postJson("/api/admin/teens", { teenId, action, ...extra });
    setBusy(null);
    if (!r.ok) return void toast.error(r.data.error ?? "Failed");
    toast.success("Done");
    router.refresh();
  }

  if (rows.length === 0) return <p className="text-gray-600">No Teen Programme profiles yet.</p>;

  return (
    <div className="overflow-x-auto bg-white rounded-2xl shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-[#512d7c] text-white text-left">
          <tr>
            <th className="p-3">Learner</th>
            <th className="p-3">Age</th>
            <th className="p-3">Parent</th>
            <th className="p-3">Status</th>
            <th className="p-3">Courses</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-800">
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-gray-100 align-top">
              <td className="p-3">
                <b>{r.name}</b>
                <div className="text-xs text-gray-500">
                  @{r.username} · {r.state ?? "—"} · {r.track ?? "no track"}
                </div>
              </td>
              <td className="p-3">
                {r.age} <span className="text-xs text-gray-500">({r.band})</span>
                <div className="text-xs text-gray-500">DOB {r.dob}</div>
              </td>
              <td className="p-3">
                {r.parent}
                <div className="text-xs text-gray-500">{r.parentEmail}</div>
                <div className="text-xs text-gray-500">{r.parentPhone}</div>
              </td>
              <td className="p-3 capitalize">{r.status}</td>
              <td className="p-3">
                {r.courses.length ? r.courses.join(", ") : <span className="text-gray-400">none</span>}
                {r.status === "active" && (
                  <div className="mt-2 flex gap-1">
                    <select
                      className="border border-gray-300 rounded px-2 py-1 text-xs max-w-[160px]"
                      value={pick[r.id] ?? ""}
                      onChange={(e) => setPick({ ...pick, [r.id]: e.target.value })}
                    >
                      <option value="">Assign course…</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={`${btn} bg-[#512d7c] text-white`}
                      disabled={!pick[r.id] || busy === r.id}
                      onClick={() => act(r.id, "assign_course", { courseId: Number(pick[r.id]) })}
                    >
                      Add
                    </button>
                  </div>
                )}
              </td>
              <td className="p-3 space-x-1 space-y-1 whitespace-nowrap">
                {r.status === "pending" && (
                  <>
                    <button type="button" className={`${btn} bg-green-600 text-white`} disabled={busy === r.id} onClick={() => act(r.id, "approve")}>
                      Approve
                    </button>
                    <button type="button" className={`${btn} bg-red-600 text-white`} disabled={busy === r.id} onClick={() => act(r.id, "reject")}>
                      Reject
                    </button>
                  </>
                )}
                {r.status === "active" && (
                  <button type="button" className={`${btn} bg-red-100 text-red-800`} disabled={busy === r.id} onClick={() => act(r.id, "suspend")}>
                    Suspend
                  </button>
                )}
                {(r.status === "suspended" || r.status === "rejected") && (
                  <button type="button" className={`${btn} bg-green-100 text-green-800`} disabled={busy === r.id} onClick={() => act(r.id, "activate")}>
                    Reactivate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
