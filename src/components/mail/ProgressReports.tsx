"use client";
// "My reports": the PDF reports the DGG Academy team has sent this person
// (progress reports for learners and parents, performance reports for tutors).
// They also arrive in Messages. View opens the PDF, Download saves it.
// Shows nothing until the first report is sent.
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, FileDown, FileText } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";

type Report = { id: number; subject: string; created_at: string; student_unread: boolean };

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });

export default function ProgressReports({
  className = "",
  title = "My progress reports",
  blurb = "From the DGG Academy team: every lesson read, video watched and quiz passed.",
}: {
  className?: string;
  title?: string;
  blurb?: string;
}) {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState<string>("");

  useLoadOnMount(async () => {
    const supabase = createBrowser();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data } = await supabase
      .from("mail_threads")
      .select("id, subject, created_at, student_unread")
      .eq("student_id", auth.user.id)
      .or("subject.ilike.%progress report%,subject.ilike.%performance report%")
      .order("created_at", { ascending: false })
      .limit(10);
    setReports(data ?? []);
  });

  async function open(id: number, download: boolean) {
    setBusy(`${id}:${download}`);
    const tab = download ? null : window.open("", "_blank");
    try {
      const res = await fetch(`/api/mail/${id}/report${download ? "?download=1" : ""}`);
      const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error || "Couldn't open the PDF.");
      if (tab) tab.location.href = j.url;
      else window.location.assign(j.url);
    } catch (e) {
      tab?.close();
      toast.error(e instanceof Error ? e.message : "Couldn't open the PDF.");
    } finally {
      setBusy("");
    }
  }

  if (!reports?.length) return null;

  return (
    <section className={`rounded-3xl border border-[#f2b42c]/40 bg-gradient-to-br from-white to-[#fdf6e3] p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-black text-[#512d7c]">
            <FileText className="h-5 w-5 text-[#f2b42c]" /> {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{blurb}</p>
        </div>
        <Link href="/dashboard/student/messages" className="text-xs font-bold text-[#512d7c] underline-offset-2 hover:underline">
          Open Messages →
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-[#f2b42c]/20">
        {reports.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">
                {r.subject.replace(/^Your (progress|performance) report:\s*/i, "")}
                {r.student_unread && (
                  <span className="ml-2 rounded-full bg-[#f2b42c] px-2 py-0.5 text-[10px] font-black text-[#512d7c] align-middle">NEW</span>
                )}
              </p>
              <p className="text-xs text-slate-500">Sent {day(r.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => open(r.id, false)}
                disabled={!!busy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#512d7c]/20 bg-white px-3 py-2 text-xs font-bold text-[#512d7c] hover:bg-purple-50 disabled:opacity-60 cursor-pointer"
              >
                <Eye className="h-4 w-4" /> {busy === `${r.id}:false` ? "Opening..." : "View"}
              </button>
              <button
                type="button"
                onClick={() => open(r.id, true)}
                disabled={!!busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#512d7c] px-3 py-2 text-xs font-bold text-white hover:bg-[#3f2261] disabled:opacity-60 cursor-pointer border-0"
              >
                <FileDown className="h-4 w-4" /> {busy === `${r.id}:true` ? "Saving..." : "Download"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
