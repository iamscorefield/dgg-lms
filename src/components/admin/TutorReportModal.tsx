"use client";
// Admin: send a tutor their performance report (PDF in Messages + email).
// Preview the PDF first; add a short note shown at the top.
import { useState } from "react";
import { Send, X } from "lucide-react";

export default function TutorReportModal({
  tutorId,
  tutorName,
  onClose,
}: {
  tutorId: string;
  tutorName: string;
  onClose: () => void;
}) {
  const [note, setNote] = useState("");
  const [email, setEmail] = useState(true);
  const [busy, setBusy] = useState<"" | "pdf" | "send">("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function previewPdf() {
    setBusy("pdf");
    setError("");
    const tab = window.open("", "_blank");
    try {
      const res = await fetch("/api/admin/tutor-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutorId, note, preview: "pdf" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not make the PDF.");
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.assign(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      tab?.close();
      setError(e instanceof Error ? e.message : "Could not make the PDF.");
    } finally {
      setBusy("");
    }
  }

  async function send() {
    setBusy("send");
    setError("");
    try {
      const res = await fetch("/api/admin/tutor-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutorId, note, email }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Something went wrong.");
      setDone(
        `Sent to ${tutorName}'s Messages${j.attached ? ", with the PDF attached" : ""}.` +
          (j.emailed ? " The PDF was also emailed." : email ? " The email couldn't be sent." : "")
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 text-left" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Send performance report to ${tutorName}`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-black text-[#512d7c]">Send performance report</h3>
            <p className="text-xs text-slate-500 whitespace-normal">
              {tutorName} · their students&apos; progress, 1-to-1 sessions, group study, peer prep and resources
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer border-0 bg-transparent">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto p-5">
          {done ? (
            <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 whitespace-normal">{done}</p>
          ) : (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Short note (shown at the top)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="e.g. Thank you for your work this month. Please book a 1-to-1 with each of your students before the end of January."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#512d7c] focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} className="h-4 w-4 accent-[#512d7c]" />
                Also email the PDF
              </label>
              {error && <p className="text-sm font-semibold text-red-600 whitespace-normal">{error}</p>}
            </>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-4">
          {done ? (
            <button type="button" onClick={onClose} className="rounded-xl bg-[#512d7c] px-4 py-2 text-sm font-bold text-white cursor-pointer border-0">
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={!!busy}
                onClick={previewPdf}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#512d7c] disabled:opacity-50 cursor-pointer"
              >
                {busy === "pdf" ? "Making PDF..." : "Preview PDF"}
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={send}
                className="inline-flex items-center gap-2 rounded-xl bg-[#512d7c] px-4 py-2 text-sm font-bold text-white disabled:opacity-50 cursor-pointer border-0"
              >
                <Send className="h-4 w-4" /> {busy === "send" ? "Sending..." : "Send report"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
