"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { track } from "@/lib/analytics";
import { PENDING_POLICY_KEY } from "@/components/auth/PolicyAgreement";

export default function AuthCallbackPage() {
  const router = useRouter();
  const supabase = createBrowser();
  const [processing, setProcessing] = useState(true);

  useEffect(() => {
    async function run() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          toast.error("Authentication failed.");
          router.replace("/login");
          return;
        }

        // GA4: a Google account created in the last 2 minutes is a new sign-up.
        const provider = String(user.app_metadata?.provider ?? "google");
        const isNewAccount =
          Date.now() - new Date(user.created_at).getTime() < 2 * 60 * 1000;
        track(isNewAccount ? "sign_up" : "login", { method: provider });

        // Google sign-up: save the policy versions ticked on the sign-up page.
        try {
          const raw = window.localStorage.getItem(PENDING_POLICY_KEY);
          if (raw) {
            window.localStorage.removeItem(PENDING_POLICY_KEY);
            const versions = JSON.parse(raw) as Record<string, string>;
            const rows = Object.entries(versions)
              .filter(([policy]) => ["terms", "privacy", "refund", "safeguarding"].includes(policy))
              .map(([policy, version]) => ({
                user_id: user.id,
                policy,
                version: String(version).slice(0, 20),
                source: "oauth_signup",
              }));
            if (rows.length) {
              const { error: policyError } = await supabase.from("policy_acceptances").insert(rows);
              if (policyError) console.error("Could not record policy acceptance:", policyError.message);
            }
          }
        } catch {
          // never block sign-in
        }

        let signupRole: "student" | "tutor" | null = null;
        if (typeof window !== "undefined") {
          const stored = window.localStorage.getItem("signup_role");
          if (stored === "tutor" || stored === "student") {
            signupRole = stored;
          }
        }

        if (signupRole === "tutor") {
          // Create tutor application if not existing
          const { data: existingApps, error: fetchError } = await supabase
            .from("tutor_applications")
            .select("id")
            .eq("user_id", user.id)
            .limit(1);

          if (fetchError) {
            console.error(fetchError);
          }

          if (!existingApps || existingApps.length === 0) {
            const { error: appError } = await supabase
              .from("tutor_applications")
              .insert({
                user_id: user.id,
                experience: "",
                qualifications: "",
                motivation: "",
                status: "pending",
              });

            if (appError) {
              console.error(appError);
              toast.error("Tutor application failed: " + appError.message);
            } else {
              const { error: profileError } = await supabase
                .from("profiles")
                .update({ role: "pending_tutor", status: "under_review" })
                .eq("id", user.id);

              if (profileError) {
                console.error(profileError);
                toast.error("Could not set tutor role: " + profileError.message);
              } else {
                toast.success(
                  "Tutor account created. We will review your application."
                );
              }
            }
          }
        } else if (signupRole === "student") {
          // Ensure new Google student signups start in 'under_review' until Terms acceptance & Admin approval
          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("status, terms_accepted_at")
            .eq("id", user.id)
            .maybeSingle();

          if (
            existingProfile &&
            !existingProfile.terms_accepted_at &&
            existingProfile.status !== "disabled"
          ) {
            await supabase
              .from("profiles")
              .update({ role: "student", status: "under_review" })
              .eq("id", user.id);
          }
        }

        // Clear the hint
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("signup_role");
        }

        // Inspect query params to catch recovery next-hops
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const nextPath = urlParams.get("next");

          if (nextPath) {
            router.replace(nextPath);
            return;
          }
        }

        // Default landing route (dashboard/page.tsx handles pending vs active routing)
        router.replace("/dashboard");
      } catch (e) {
        console.error(e);
        toast.error("Something went wrong.");
        router.replace("/login");
      } finally {
        setProcessing(false);
      }
    }

    run();
  }, [router, supabase]);

  if (processing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-sm text-gray-500">Finishing sign in...</p>
      </div>
    );
  }

  return null;
}