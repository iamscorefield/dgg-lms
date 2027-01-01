"use client";

// Asks for a phone number on the waiting pages. People who sign up with Google
// skip the sign-up form, and tutors who joined before 1 Jan 2027 were never asked.
import { useState } from "react";
import { createBrowser } from "@/lib/supabase-client";
import { validPhone } from "@/lib/assessment";

export default function PhoneNumberBox({ userId, onSaved }: { userId: string; onSaved: (phone: string) => void }) {
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const clean = phone.trim();
    if (!validPhone(clean)) {
      setError("Please enter a valid phone or WhatsApp number.");
      return;
    }
    setSaving(true);
    setError(null);
    const { error: saveError } = await createBrowser().from("profiles").update({ phone: clean }).eq("id", userId);
    setSaving(false);
    if (saveError) setError("We couldn't save your number. Please try again.");
    else onSaved(clean);
  }

  return (
    <form onSubmit={save} noValidate className="rounded-xl border border-[#f2b42c] bg-amber-50 p-4 space-y-3">
      <div>
        <label htmlFor="my-phone" className="block text-sm font-bold text-[#512d7c]">
          What number can we call you on?
        </label>
        <p className="text-xs text-gray-700 mt-0.5">
          Phone or WhatsApp. Our team uses it to set up your call.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id="my-phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          maxLength={20}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. +2348012345678"
          className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving..." : "Save number"}
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </form>
  );
}
