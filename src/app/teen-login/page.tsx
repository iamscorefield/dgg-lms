"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { postJson } from "@/lib/family-client";
import PinInput from "@/components/family/PinInput";

// Teen Programme: a child signs in on their own device with the username and
// PIN their parent set up.
export default function TeenLoginPage() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.length !== 4) return void toast.error("Enter your 4-digit PIN.");
    setBusy(true);
    const r = await postJson<{ redirect?: string }>("/api/family/teen-login", { username, pin });
    setBusy(false);
    if (!r.ok) return void toast.error(r.data.error ?? "Could not sign you in.");
    window.location.href = r.data.redirect ?? "/dashboard/teen";
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 bg-[#f8f5fc]">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl shadow-sm p-8 space-y-5">
        <div className="text-center space-y-1">
          <p className="text-4xl">🦉</p>
          <h1 className="text-2xl font-extrabold text-[#512d7c]">Teen Programme sign in</h1>
          <p className="text-sm text-gray-600">Use the username and PIN your parent gave you.</p>
        </div>
        <div>
          <label htmlFor="t-user" className="block text-sm font-semibold text-[#512d7c] mb-1">
            Username
          </label>
          <input
            id="t-user"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            autoComplete="username"
            autoCapitalize="none"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
          />
        </div>
        <PinInput id="t-pin" value={pin} onChange={setPin} autoFocus={false} />
        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 bg-[#f2b42c] text-black font-bold rounded-full hover:bg-[#e0a51a] disabled:opacity-60"
        >
          {busy ? "Signing in..." : "Sign in"}
        </button>
        <p className="text-center text-xs text-gray-600">
          Forgot your PIN? Ask your parent to reset it.
          <br />
          Parent or adult learner?{" "}
          <Link href="/login" className="text-[#512d7c] underline">
            Sign in here
          </Link>
        </p>
      </form>
    </div>
  );
}
