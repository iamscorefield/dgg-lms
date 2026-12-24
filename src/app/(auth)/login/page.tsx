"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import LoginForm from "@/components/auth/LoginForm";
import { AuthShell, GoogleButton, OrDivider, FormAlert, Spinner, inputCls, labelCls, primaryBtn } from "@/components/auth/AuthUI";
import { createBrowser } from "@/lib/supabase-client";

export default function LoginPage() {
  const supabase = createBrowser();
  const router = useRouter();

  const [isForgotView, setIsForgotView] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStatus, setResetStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [sendingReset, setSendingReset] = useState(false);

  const handleOAuthLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setSendingReset(true);
    setResetStatus(null);
    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
      redirectTo: `${window.location.origin}/update-password`,
    });
    setSendingReset(false);
    if (error) {
      setResetStatus({ type: "error", msg: error.message });
    } else {
      setResetStatus({
        type: "success",
        msg: "Reset link sent! Check your email (and spam folder) and tap the link to set a new password.",
      });
      setResetEmail("");
    }
  };

  // Already signed in? Go straight to the dashboard (or the 2-step code page).
  // The form shows at once while this runs, so there's no blank screen.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (cancelled || error || !data.user) return;
      const { data: mfaData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (mfaData && mfaData.nextLevel === "aal2" && mfaData.currentLevel !== "aal2") {
        router.replace("/verify-mfa");
        return;
      }
      router.replace("/dashboard");
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  return (
    <AuthShell
      image="/images/login.jpg"
      imageAlt="A DGG Academy student learning online"
      headline="Welcome back."
      subline="Pick up right where you stopped: your lessons, quizzes and certificates are waiting."
    >
      {!isForgotView ? (
        <div key="login" className="dgg-auth-in">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#512d7c]">Log in</h2>
          <p className="mt-1 text-sm text-slate-600">
            New here?{" "}
            <Link href="/signup" className="font-semibold text-[#512d7c] hover:underline">
              Create a free account
            </Link>
          </p>

          <div className="mt-6">
            <GoogleButton label="Continue with Google" onClick={handleOAuthLogin} />
          </div>
          <OrDivider />
          <LoginForm onForgot={() => setIsForgotView(true)} />

          <p className="mt-6 rounded-xl bg-[#f8f5fc] px-4 py-3 text-center text-sm text-slate-700">
            Teen Programme learner?{" "}
            <Link href="/teen-login" className="font-semibold text-[#512d7c] hover:underline">
              Sign in with your username and PIN
            </Link>
          </p>
        </div>
      ) : (
        <div key="forgot" className="dgg-auth-in">
          <button
            type="button"
            onClick={() => {
              setIsForgotView(false);
              setResetStatus(null);
            }}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#512d7c] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back to log in
          </button>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f2b42c]/20 text-[#512d7c]">
            <KeyRound className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#512d7c]">Reset your password</h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter the email you signed up with and we&apos;ll send you a link to set a new password.
          </p>

          <form onSubmit={handleRequestPasswordReset} className="mt-6 space-y-4">
            {resetStatus && <FormAlert kind={resetStatus.type}>{resetStatus.msg}</FormAlert>}
            <div>
              <label htmlFor="reset-email" className={labelCls}>Email</label>
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>
            <button type="submit" disabled={sendingReset} className={primaryBtn}>
              {sendingReset ? <><Spinner /> Sending…</> : "Send reset link"}
            </button>
          </form>
        </div>
      )}
    </AuthShell>
  );
}
