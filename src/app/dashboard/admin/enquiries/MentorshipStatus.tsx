"use client";
// Small status picker for one mentorship request on the Enquiries page.
import { useState } from "react";

const OPTIONS = [
  { value: "pending", label: "Waiting" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Done" },
];

export default function MentorshipStatus({ id, status }: { id: string; status: string | null }) {
  const [value, setValue] = useState(status || "pending");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function change(next: string) {
    const before = value;
    setValue(next);
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/mentorship", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next }),
    }).catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      setValue(before);
      setError("Couldn't save. Try again.");
    }
  }

  const colour =
    value === "closed" ? "bg-emerald-100 text-emerald-900" : value === "contacted" ? "bg-sky-100 text-sky-900" : "bg-amber-100 text-amber-900";

  return (
    <span className="inline-flex items-center gap-2">
      <select
        aria-label="Request status"
        value={value}
        disabled={saving}
        onChange={(e) => void change(e.target.value)}
        className={`rounded-full px-2 py-0.5 text-xs font-semibold border-0 cursor-pointer ${colour}`}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}
