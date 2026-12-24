"use client";

import { useState } from "react";
import Link from "next/link";
import { postJson } from "@/lib/family-client";
import PinInput from "@/components/family/PinInput";
import { AuthShell, FormAlert, Spinner, inputCls, labelCls, primaryBtn } from "@/components/auth/AuthUI";

// Teen Programme: a child signs in on their own device with the username and
// PIN their parent set up. Same look as the other sign-in pages.
export default function TeenLoginPage() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.length !== 4) {
      setError("Enter your 4-digit PIN.");
      return;
    }
    setBusy(true);
    setError("");
    const r = await postJson<{ redirect?: string }>("/api/family/teen-login", { username, pin });
    if (!r.ok) {
      setBusy(false);
      setError(r.data.error ?? "Could not sign you in. Check your username and PIN.");
      return;
    }
    window.location.href = r.data.redirect ?? "/dashboard/teen";
  }

  return (
    <AuthShell
      image="/images/signup.jpg"
      imageAlt="A young learner studying"
      headline="Ready to learn?"
      subline="Sign in with the username and PIN your parent gave you."
      points={["Lessons made for your age", "Learn and chat with your class", "Earn your own certificates"]}
    >
      <p className="text-4xl" aria-hidden="true">🦉</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#512d7c]">Teen Programme sign in</h2>
      <p className="mt-1 text-sm text-slate-600">For learners aged 7–17.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {error && <FormAlert kind="error">{error}</FormAlert>}
        <div>
          <label htmlFor="t-user" className={labelCls}>Username</label>
          <input
            id="t-user"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="e.g. ada_codes"
            required
            className={inputCls}
          />
        </div>
        <PinInput id="t-pin" value={pin} onChange={setPin} autoFocus={false} />
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? <><Spinner /> Signing in…</> : "Sign in"}
        </button>
      </form>

      <div className="mt-6 space-y-2 rounded-xl bg-[#f8f5fc] px-4 py-3 text-center text-sm text-slate-700">
        <p>Forgot your PIN? Ask your parent to reset it.</p>
        <p>
          Parent or adult learner?{" "}
          <Link href="/login" className="font-semibold text-[#512d7c] hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
