"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { AuthShell, FormAlert, PasswordInput, PasswordStrength, Spinner, labelCls, primaryBtn } from "@/components/auth/AuthUI";

export default function UpdatePasswordPage() {
  const supabase = createBrowser();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [updating, setUpdating] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setStatus({ type: "error", msg: "Your password must be at least 6 characters long." });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ type: "error", msg: "The two passwords don't match." });
      return;
    }
    setUpdating(true);
    setStatus(null);
    // Saved exactly as typed, so it matches what they type at sign-in.
    const { error } = await supabase.auth.updateUser({ password });
    setUpdating(false);
    if (error) {
      setStatus({ type: "error", msg: error.message });
      return;
    }
    setStatus({ type: "success", msg: "Password updated! Taking you to your dashboard…" });
    setPassword("");
    setConfirmPassword("");
    setTimeout(() => router.push("/dashboard"), 2500);
  };

  return (
    <AuthShell
      image="/images/login.jpg"
      imageAlt="A DGG Academy student learning online"
      headline="A fresh start."
      subline="Choose a new password and you're straight back to your lessons."
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2b42c]/20 text-[#512d7c]">
        <Lock className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#512d7c]">Set a new password</h2>
      <p className="mt-1 text-sm text-slate-600">Use at least 6 characters.</p>

      <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
        {status && <FormAlert kind={status.type}>{status.msg}</FormAlert>}
        <div>
          <label htmlFor="new-password" className={labelCls}>New password</label>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
          <PasswordStrength value={password} />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelCls}>Type it again</label>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Same password again"
          />
        </div>
        <button type="submit" disabled={updating} className={primaryBtn}>
          {updating ? <><Spinner /> Saving…</> : "Save new password"}
        </button>
      </form>
    </AuthShell>
  );
}
