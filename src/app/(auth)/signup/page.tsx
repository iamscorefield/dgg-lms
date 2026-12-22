"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import SignupForm from "@/components/auth/SignupForm";
import ConsultationPopup from "@/components/ConsultationPopup";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import PolicyAgreement, { PENDING_POLICY_KEY } from "@/components/auth/PolicyAgreement";
import { acceptedVersions } from "@/lib/policies";

export type RoleChoice = "student" | "tutor" | "parent";

export default function SignupPage() {
  const supabase = createBrowser();
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [roleChoice, setRoleChoice] = useState<RoleChoice>("student");
  // Shared by the Google button and the email form (one choice, two boxes).
  const [agreed, setAgreed] = useState(false);
  // Parents agree to a different set of policies, so ask again on a change.
  const chooseRole = (r: RoleChoice) => {
    setRoleChoice(r);
    setAgreed(false);
  };

  const handleScrollToForm = () => {
    const el = document.getElementById("signup-form");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleOAuthSignup = async () => {
    if (!agreed) {
      toast.error("Please tick the box to agree to the Terms of Use and Privacy Policy.");
      return;
    }
    if (typeof window !== "undefined") {
      // remember if they chose student or tutor
      window.localStorage.setItem("signup_role", roleChoice);
      // recorded against the account in /auth/callback
      try {
        window.localStorage.setItem(
          PENDING_POLICY_KEY,
          JSON.stringify(acceptedVersions(["terms", "privacy"]))
        );
      } catch {}
    }

    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback`
        : undefined;

    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: redirectTo ? { redirectTo } : undefined,
    });
  };

  useEffect(() => {
    async function checkUser() {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data.user) {
        router.replace("/dashboard");
      } else {
        // /signup?role=parent (or tutor) opens with that choice selected
        const r = new URLSearchParams(window.location.search).get("role");
        if (r === "parent" || r === "tutor") setRoleChoice(r);
        setCheckingSession(false);
      }
    }
    checkUser();
  }, [router, supabase]);

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-sm text-gray-500">Checking your session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left - Image (desktop only) */}
      <div className="relative w-full lg:w-1/2 hidden lg:flex items-center justify-center bg-[#f5f5f5]">
        <Image
          src="/images/signup.jpg"
          alt="Sign up"
          width={650}
          height={1000}
          className="h-auto w-auto max-h-[500vh] object-contain m-4 rounded-3xl"
          priority
        />
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-6 sm:px-8 py-12 lg:py-24">
        <div className="max-w-md w-full space-y-8">
          {/* Icon + switch link + title */}
          <div className="text-center space-y-4 mt-6 lg:mt-10">
            <div className="flex itemscenter justify-center gap-3 mb-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f2b42c] text-[#512d7c] font-bold">
                ✨
              </span>
              <span className="text-sm text-gray-600">
                Already have an account?{" "}
                <a
                  href="/login"
                  className="text-[#512d7c] font-semibold hover:underline"
                >
                  Switch to login
                </a>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#512d7c] mb-1">
              Create your DGG Academy account
            </h2>

            {/* Shared role toggle */}
            <div className="mt-3">
              <p className="block text-base font-semibold text-[#512d7c] mb-2">
                I want to sign up as
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  type="button"
                  onClick={() => chooseRole("student")}
                  className={`px-4 py-2 rounded-full border text-sm font-medium ${
                    roleChoice === "student"
                      ? "bg-[#512d7c] text-white border-[#512d7c]"
                      : "bg-white text-[#512d7c] border-gray-300"
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => chooseRole("tutor")}
                  className={`px-4 py-2 rounded-full border text-sm font-medium ${
                    roleChoice === "tutor"
                      ? "bg-[#512d7c] text-white border-[#512d7c]"
                      : "bg-white text-[#512d7c] border-gray-300"
                  }`}
                >
                  Tutor
                </button>
                <button
                  type="button"
                  onClick={() => chooseRole("parent")}
                  className={`px-4 py-2 rounded-full border text-sm font-medium ${
                    roleChoice === "parent"
                      ? "bg-[#512d7c] text-white border-[#512d7c]"
                      : "bg-white text-[#512d7c] border-gray-300"
                  }`}
                >
                  Parent
                </button>
              </div>
              {roleChoice === "parent" && (
                <p className="mt-3 text-sm text-gray-600">
                  For the Teen Programme (ages 7–17). You create the account, then add each child
                  with their own PIN. Learners aged 18+ sign up as a Student.
                </p>
              )}
            </div>
          </div>

          {/* Social / Email options (parents sign up by email, with a phone number) */}
          {roleChoice !== "parent" && (
          <>
          <div className="space-y-4 mt-4">
            <PolicyAgreement id="agree-oauth" checked={agreed} onChange={setAgreed} />

            {/* Google signup uses same roleChoice */}
            <button
              type="button"
              onClick={handleOAuthSignup}
              className="w-full py-3 sm:py-4 border border-gray-300 rounded-full flex items-center justify-center gap-3 hover:bg-gray-50 transition"
            >
              <span className="text-2xl font-bold text-red-600">G</span>
              <span className="font-medium text-black">
                Continue with Google as{" "}
                {roleChoice === "student" ? "Student" : "Tutor"}
              </span>
            </button>

            {/* Scroll to email form */}
            <button
              type="button"
              onClick={handleScrollToForm}
              className="w-full py-3 sm:py-4 border border-gray-300 rounded-full flex items-center justify-center gap-3 hover:bg-gray-50 transition"
            >
              <span className="text-2xl">✉️</span>
              <span className="font-medium text-black">
                Continue with email as{" "}
                {roleChoice === "student" ? "Student" : "Tutor"}
              </span>
            </button>
          </div>

          <div className="text-center text-black my-4">or</div>
          </>
          )}

          {/* Email form section */}
          <div id="signup-form">
            <SignupForm initialRole={roleChoice} agreed={agreed} onAgreedChange={setAgreed} />
          </div>

          <p className="text-center text-black mt-6">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-[#f2b42c] font-bold hover:underline"
            >
              Log in
            </a>
          </p>
        </div>
      </div>
      <ConsultationPopup />
    </div>
  );
}
