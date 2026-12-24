"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errors";
import { AuthShell, FormAlert, Spinner, labelCls, primaryBtn } from "@/components/auth/AuthUI";

export default function VerifyMfaPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const supabase = createBrowser();
  const router = useRouter();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) {
      setError("Please enter all 6 digits.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (factorsError) throw factorsError;
      const totpFactor = factors.totp?.[0];
      if (!totpFactor) throw new Error("Two-step sign-in isn't set up on this account.");

      const { error: challengeError } = await supabase.auth.mfa.challengeAndVerify({
        factorId: totpFactor.id,
        code: code.trim(),
      });
      if (challengeError) throw challengeError;

      toast.success("Verified. Welcome back!");
      router.replace("/dashboard");
    } catch (err) {
      setError(errorMessage(err, "That code didn't work. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      image="/images/login.jpg"
      imageAlt="A DGG Academy student learning online"
      headline="One more step."
      subline="Your account has two-step sign-in turned on, which keeps it safe."
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2b42c]/20 text-[#512d7c]">
        <ShieldCheck className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#512d7c]">Security check</h2>
      <p className="mt-1 text-sm text-slate-600">Enter the 6-digit code from your authenticator app.</p>

      <form onSubmit={handleVerify} className="mt-6 space-y-4">
        {error && <FormAlert kind="error">{error}</FormAlert>}
        <div>
          <label htmlFor="mfa-code" className={labelCls}>6-digit code</label>
          <input
            id="mfa-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-center font-mono text-2xl font-bold tracking-[0.5em] text-slate-900 transition focus:border-[#512d7c] focus:outline-none focus:ring-4 focus:ring-[#512d7c]/10"
            required
            autoFocus
          />
        </div>
        <button type="submit" disabled={loading || code.length < 6} className={primaryBtn}>
          {loading ? <><Spinner /> Checking…</> : "Verify and continue"}
        </button>
      </form>
    </AuthShell>
  );
}
