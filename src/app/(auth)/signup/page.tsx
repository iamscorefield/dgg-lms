"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import SignupForm from "@/components/auth/SignupForm";
import { AuthShell } from "@/components/auth/AuthUI";
import ConsultationPopup from "@/components/ConsultationPopup";
import { createBrowser } from "@/lib/supabase-client";
import { PENDING_POLICY_KEY } from "@/components/auth/PolicyAgreement";
import { acceptedVersions } from "@/lib/policies";

export type RoleChoice = "student" | "tutor" | "parent";

export default function SignupPage() {
  const supabase = createBrowser();
  const router = useRouter();
  const [roleChoice, setRoleChoice] = useState<RoleChoice>("student");
  // Shared by the Google button and the email form (one choice).
  const [agreed, setAgreed] = useState(false);
  // Parents agree to a different set of policies, so ask again on a change.
  const chooseRole = (r: RoleChoice) => {
    if (r === roleChoice) return;
    setRoleChoice(r);
    setAgreed(false);
  };

  const handleOAuthSignup = async () => {
    if (!agreed) {
      toast.error("Please tick the box to agree to the Terms of Use and Privacy Policy.");
      return;
    }
    // Remember the role and the policy versions; /auth/callback saves them.
    window.localStorage.setItem("signup_role", roleChoice);
    try {
      window.localStorage.setItem(PENDING_POLICY_KEY, JSON.stringify(acceptedVersions(["terms", "privacy"])));
    } catch {}
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  useEffect(() => {
    // /signup?role=parent (or tutor) opens with that choice selected
    const r = new URLSearchParams(window.location.search).get("role");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the URL after mount
    if (r === "parent" || r === "tutor") setRoleChoice(r);
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!cancelled && !error && data.user) router.replace("/dashboard");
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  const copy =
    roleChoice === "tutor"
      ? { headline: "Teach what you know.", subline: "Share your skills with eager learners across Nigeria, and earn while you do it.", points: ["Students matched to you by our team", "Live classes and 1-to-1 sessions", "Ready-made lessons to teach from"] }
      : roleChoice === "parent"
      ? { headline: "Tech skills for your child, the safe way.", subline: "One parent account for the whole family. You follow every step of their learning.", points: ["For ages 7–17", "You see their classes, grades and certificates", "Vetted tutors and a safeguarding policy"] }
      : { headline: "Start learning for free.", subline: "Practical digital, tech and business skills, at your own pace, with real tutors.", points: undefined };

  return (
    <AuthShell image="/images/signup.jpg" imageAlt="A DGG Academy student studying" headline={copy.headline} subline={copy.subline} points={copy.points}>
      <h2 className="text-2xl font-extrabold tracking-tight text-[#512d7c]">Create your account</h2>
      <p className="mt-1 mb-6 text-sm text-slate-600">
        Already have one?{" "}
        <Link href="/login" className="font-semibold text-[#512d7c] hover:underline">
          Log in
        </Link>
      </p>
      <SignupForm
        role={roleChoice}
        onRoleChange={chooseRole}
        agreed={agreed}
        onAgreedChange={setAgreed}
        onGoogle={handleOAuthSignup}
      />
      <ConsultationPopup />
    </AuthShell>
  );
}
