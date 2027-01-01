"use client";

// Asks for the sign-up details an account doesn't have yet. People who join with
// Google skip the sign-up form, and tutors were not asked for a number before 1 Jan 2027.
import { useEffect, useState } from "react";
import { HEARD_FROM } from "@/lib/onboarding-config";
import { DETAIL_MAX, EDUCATION_OPTIONS, OPTIONAL, type DetailKey } from "@/lib/signup-details";

const ASK: Record<DetailKey, { label: string; placeholder: string; hint?: string; long?: boolean }> = {
  phone: { label: "Phone or WhatsApp number", placeholder: "e.g. +2348012345678", hint: "Our team uses it to set up your call." },
  institution_name: { label: "School or university", placeholder: "e.g. University of Lagos" },
  discipline: { label: "Course of study", placeholder: "e.g. Computer Science, Economics" },
  education_level: { label: "Level of education", placeholder: "" },
  experience: { label: "Teaching experience", placeholder: "Where and what have you taught, and for how long?", long: true },
  qualifications: { label: "Qualifications", placeholder: "Degrees, certificates or other proof of your skills", long: true },
  motivation: { label: "Why do you want to teach at DGG Academy?", placeholder: "Tell us what drives you", long: true },
  heard_from: { label: "How did you hear about us?", placeholder: "" },
};
const field =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#512d7c]";

export default function FinishDetails({ onNeeded, onSaved }: { onNeeded: (needed: boolean) => void; onSaved: () => void }) {
  const [missing, setMissing] = useState<DetailKey[]>([]);
  const [values, setValues] = useState<Partial<Record<DetailKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/my-details", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { missing?: DetailKey[] } | null) => {
        const list = j?.missing ?? [];
        if (!live || !list.some((k) => !OPTIONAL.includes(k))) return;
        setMissing(list);
        onNeeded(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [onNeeded]);

  if (!missing.length) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/my-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error || "We couldn't save your details. Please try again.");
        if (json?.field) document.getElementById(`detail-${json.field}`)?.focus();
        return;
      }
      setMissing([]);
      onNeeded(false);
      onSaved();
    } catch {
      setError("We couldn't save your details. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form id="finish-details" onSubmit={save} className="rounded-xl border border-[#f2b42c] bg-amber-50 p-4 sm:p-5 space-y-4">
      <div>
        <h2 className="text-base font-bold text-[#512d7c]">Finish your details</h2>
        <p className="text-xs sm:text-sm text-gray-700 mt-0.5">We need these before our team can review your account.</p>
      </div>
      {missing.map((k) => {
        const a = ASK[k];
        const optional = OPTIONAL.includes(k);
        const shared = {
          id: `detail-${k}`,
          required: !optional,
          value: values[k] ?? "",
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
            setValues((v) => ({ ...v, [k]: e.target.value })),
          className: field,
        };
        return (
          <div key={k}>
            <label htmlFor={`detail-${k}`} className="block text-sm font-semibold text-gray-900 mb-1.5">
              {a.label} {optional && <span className="font-normal text-gray-500">(optional)</span>}
            </label>
            {k === "education_level" || k === "heard_from" ? (
              <select {...shared}>
                <option value="">Choose one</option>
                {k === "education_level"
                  ? EDUCATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
                  : HEARD_FROM.map((h) => <option key={h}>{h}</option>)}
              </select>
            ) : a.long ? (
              <textarea {...shared} rows={3} maxLength={DETAIL_MAX[k]} placeholder={a.placeholder} />
            ) : (
              <input
                {...shared}
                type={k === "phone" ? "tel" : "text"}
                inputMode={k === "phone" ? "tel" : undefined}
                autoComplete={k === "phone" ? "tel" : k === "institution_name" ? "organization" : undefined}
                maxLength={DETAIL_MAX[k]}
                placeholder={a.placeholder}
              />
            )}
            {a.hint && <p className="mt-1 text-xs text-gray-600">{a.hint}</p>}
          </div>
        );
      })}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
      >
        {saving ? "Saving..." : "Save my details"}
      </button>
    </form>
  );
}
