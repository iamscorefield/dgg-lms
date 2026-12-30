"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";

/** "Report a concern" and "Switch profile" for Teen Programme learners. */
export default function TeenActions({ young }: { young: boolean }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<number | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await postJson<{ reference?: number }>("/api/safeguarding/report", { description: text });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not send. Please tell a trusted adult.");
    setSent(r.data.reference ?? 0);
    setText("");
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <section id="report" className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 space-y-3 scroll-mt-24">
        <h2 className="text-xl font-bold text-[#512d7c]">Report a concern</h2>
        <p className="text-sm text-gray-700">
          {young
            ? "Did someone say or do something that made you feel sad, scared or unsafe? Tell us here, and tell a grown-up you trust."
            : "If anyone online made you feel unsafe or uncomfortable (a tutor, a classmate, anyone), tell us. Only our safeguarding team reads this. You won't get in trouble."}
        </p>
        {sent !== null ? (
          <p className="text-sm bg-green-50 border border-green-200 rounded-xl p-3 text-green-900">
            Thank you for telling us. {sent ? `Your reference is #${sent}. ` : ""}Our team will look at it today.
          </p>
        ) : (
          <form onSubmit={send} className="space-y-3">
            <textarea
              aria-label="Your message"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              minLength={5}
              maxLength={4000}
              placeholder={young ? "What happened?" : "Tell us what happened"}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-full bg-[#512d7c] text-white font-bold disabled:opacity-60"
            >
              {busy ? "Sending..." : "Send to the safety team"}
            </button>
          </form>
        )}
        <p className="text-xs text-gray-600">In danger right now? Call 112 or tell an adult near you.</p>
      </section>
      <section className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
        <h2 className="text-xl font-bold text-[#512d7c]">Not you?</h2>
        <p className="text-sm text-gray-700">Switch to another family profile.</p>
        <a href="/family" className="inline-block px-5 py-2.5 rounded-full bg-[#f2b42c] text-black font-bold">
          Switch profile
        </a>
      </section>
    </div>
  );
}
