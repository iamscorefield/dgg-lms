"use client";
// Pending tutor applications (moved here from the admin overview): approve or
// reject each one. Approving sends the welcome email (account-approved webhook).
import { useState } from "react";
import toast from "react-hot-toast";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";

type App = {
  id: string;
  raw: string | number;
  user_id: string;
  experience: string | null;
  applied_at: string | null;
  name: string | null;
  email: string | null;
};

const day = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }) : "—";

export default function TutorApplications({ onChanged }: { onChanged?: () => void }) {
  const [apps, setApps] = useState<App[] | null>(null);
  const [busy, setBusy] = useState("");

  async function load() {
    const supabase = createBrowser();
    const { data } = await supabase
      .from("tutor_applications")
      .select("id, user_id, experience, applied_at")
      .eq("status", "pending")
      .order("applied_at", { ascending: false });
    const ids = (data ?? []).map((a) => a.user_id);
    const { data: people } = ids.length
      ? await supabase.from("profiles").select("id, full_name, email").in("id", ids)
      : { data: [] as { id: string; full_name: string | null; email: string | null }[] };
    const byId = new Map((people ?? []).map((p) => [p.id, p]));
    setApps(
      (data ?? []).map((a) => ({
                id: String(a.id),
        raw: a.id,
        user_id: a.user_id,
        experience: a.experience,
        applied_at: a.applied_at,
        name: byId.get(a.user_id)?.full_name ?? null,
        email: byId.get(a.user_id)?.email ?? null,
      }))
    );
  }
  useLoadOnMount(load);

  async function act(app: App, action: "approve" | "reject") {
    if (action === "reject" && !window.confirm(`Reject ${app.name || "this applicant"}'s tutor application?`)) return;
    setBusy(`${app.id}:${action}`);
    try {
      const res = await fetch(`/api/admin/tutors/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: app.raw, userId: app.user_id }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(j.error || "That didn't work. Please try again.");
      toast.success(action === "approve" ? "Approved. They'll get the welcome email." : "Application rejected.");
      await load();
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "That didn't work. Please try again.");
    } finally {
      setBusy("");
    }
  }

  if (!apps?.length) return null;

  return (
    <section id="applications" className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-amber-100 bg-amber-50 px-5 py-3">
        <h2 className="text-sm font-black text-amber-800">Pending tutor applications ({apps.length})</h2>
        <p className="text-[11px] text-amber-700">Approve to give them tutor access.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Applicant</th>
              <th className="px-4 py-2.5">Experience</th>
              <th className="px-4 py-2.5">Applied</th>
              <th className="px-4 py-2.5 text-right">Decision</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3">
                  <p className="font-bold text-[#512d7c]">{a.name || "Unnamed applicant"}</p>
                  <p className="font-mono text-[11px] text-slate-500">{a.email || "—"}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700 max-w-[320px]">{a.experience || "Not given"}</td>
                <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">{day(a.applied_at)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => act(a, "approve")}
                    className="mr-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 border-0 cursor-pointer"
                  >
                    {busy === `${a.id}:approve` ? "Approving..." : "Approve"}
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => act(a, "reject")}
                    className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                  >
                    {busy === `${a.id}:reject` ? "Rejecting..." : "Reject"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
