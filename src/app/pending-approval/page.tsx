"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/push";
import { createBrowser } from "@/lib/supabase-client";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  FileText,
  RefreshCw,
  LogOut,
  AlertCircle,
  X,
  ExternalLink,
} from "lucide-react";
import { errorMessage } from "@/lib/errors";
import { POLICIES } from "@/lib/policies";
import PhoneNumberBox from "@/components/PhoneNumberBox";
import AssessmentBooking from "@/components/AssessmentBooking";

type TutorPendingProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  status: "active" | "disabled" | "under_review" | null;
  status_reason: string | null;
  terms_accepted_at: string | null;
  faculty_badge_id: string | null;
  is_approved_faculty: boolean | null;
  phone: string | null;
  whatsapp_number: string | null;
};

const TERMS_IFRAME_SRC = "/terms?embed=1";

export default function TutorPendingApprovalPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [profile, setProfile] = useState<TutorPendingProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function fetchTutorStatus(isManualRefresh = false) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const { data, error: profileError } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, role, status, status_reason, terms_accepted_at, faculty_badge_id, is_approved_faculty, phone, whatsapp_number"
      )
      .eq("id", session.user.id)
      .single();

    if (profileError || !data) {
      setError("Unable to verify your tutor account status. Please try again.");
      setLoading(false);
      setChecking(false);
      return;
    }

    // If not a tutor/pending_tutor, send to main dashboard router
    if (data.role !== "tutor" && data.role !== "pending_tutor") {
      router.replace("/dashboard");
      return;
    }

    const isApproved =
      data.role === "tutor" &&
      (data.status === "active" || data.status === null);

    // Unlock tutor dashboard only when approved AND Tutor Terms have been accepted
    if (isApproved && data.terms_accepted_at) {
      router.replace("/dashboard/tutor");
      return;
    }

    setProfile(data as TutorPendingProfile);
    if (data.terms_accepted_at) {
      setAgreed(true);
      if (isManualRefresh) {
        setMessage(
          "You've already agreed to the Tutor Terms. Your application is still waiting for our team to approve it."
        );
      }
    }

    setLoading(false);
    setChecking(false);
  }

  useLoadOnMount(() => fetchTutorStatus(false));

  const needsPhone = Boolean(profile && !profile.phone && !profile.whatsapp_number);

  async function handleAcceptTutorTerms(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;

    if (!agreed) {
      setError(
        "Please tick the box to confirm you've read and agree to the DGG Academy Tutor Terms."
      );
      return;
    }

    if (needsPhone) {
      setError("Please add your phone or WhatsApp number first, so our team can reach you.");
      document.getElementById("my-phone")?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const acceptedTimestamp = new Date().toISOString();

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          terms_accepted_at: acceptedTimestamp,
        })
        .eq("id", profile.id);

      if (updateError) throw updateError;

      // Tell the admin team this account has signed and can be approved (does not block).
      void fetch("/api/notify/terms-signed", { method: "POST" }).catch(() => {});

      // Record which version of the Terms was accepted (does not block).
      void supabase
        .from("policy_acceptances")
        .insert({
          user_id: profile.id,
          policy: "terms",
          version: POLICIES.terms.version,
          source: "pending_page",
        })
        .then(({ error }) => {
          if (error) console.error("Could not record terms acceptance:", error.message);
        });

      const isApproved =
        profile.role === "tutor" &&
        (profile.status === "active" || profile.status === null);

      if (isApproved) {
        router.replace("/dashboard/tutor");
        return;
      }

      setProfile((prev) =>
        prev ? { ...prev, terms_accepted_at: acceptedTimestamp } : prev
      );
      setMessage(
        "Thanks, your agreement is saved. Our team will now review your profile."
      );
    } catch (err) {
      console.error(err);
      setError(errorMessage(err, "Couldn't save your agreement. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  function handleAgreeFromModal() {
    setAgreed(true);
    setError(null);
    setTermsModalOpen(false);
  }

  async function handleLogout() {
    await signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <p className="text-sm font-medium text-gray-600">
          Verifying tutor &amp; faculty application status...
        </p>
      </div>
    );
  }

  const isDisabled = profile?.status === "disabled";
  const hasAcceptedTerms = Boolean(profile?.terms_accepted_at);
  const badgeId =
    profile?.faculty_badge_id ||
    (profile?.id ? `DGG-FAC-${profile.id.slice(0, 6).toUpperCase()}` : null);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between py-10 px-4 sm:px-6">
      <div className="max-w-3xl w-full mx-auto space-y-6">
        {/* Top Brand & Logout Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#512d7c] text-[#f2b42c] flex items-center justify-center font-black text-lg shadow">
              D
            </div>
            <div>
              <p className="text-base font-bold text-[#512d7c] leading-tight">
                DGG Academy Faculty
              </p>
              <p className="text-xs text-gray-500">
                Tutor Verification &amp; Facilitator Compliance Gate
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f2b42c] hover:bg-[#e0a31d] text-[#512d7c] text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow border border-gray-100 p-6 sm:p-8 space-y-6">
          {/* Status Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${
                  isDisabled
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {isDisabled ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    Faculty Access Restricted
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Pending Faculty Review &amp; Terms Agreement
                  </>
                )}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
                Welcome, {profile?.full_name || "Facilitator"}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {isDisabled
                  ? "Your tutor account is on hold. Please contact support."
                  : "Before you can use the Tutor Dashboard or appear on our website, book a short assessment call with our team and accept the Tutor Terms below."}
              </p>
            </div>

            {badgeId && (
              <div className="rounded-xl bg-purple-50 border border-purple-100 px-4 py-2.5 shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#512d7c]">
                  Faculty Reference
                </p>
                <p className="text-xs font-mono font-bold text-gray-900 mt-0.5">
                  {badgeId}
                </p>
              </div>
            )}
          </div>

          {profile?.status_reason && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900">
              <strong>Admin Note:</strong> {profile.status_reason}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-xs sm:text-sm text-green-800">
              {message}
            </div>
          )}

          {needsPhone && !isDisabled && profile && (
            <PhoneNumberBox
              userId={profile.id}
              onSaved={(phone) => {
                setError(null);
                setProfile((prev) => (prev ? { ...prev, phone } : prev));
                setMessage("Thanks, your number is saved. Our team will call you on it.");
              }}
            />
          )}

          {/* Tutor-Specific Terms & Conditions Box */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#512d7c] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#f2b42c]" />
                  Tutor &amp; Faculty Terms of Engagement (5 Core Rules)
                </h2>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Specific to instructors, mentors, and track facilitators—open
                  General Terms to view the full /terms page right here.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTermsModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#512d7c] hover:underline cursor-pointer"
              >
                <span>Read General Terms</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 sm:p-5 max-h-72 overflow-y-auto space-y-3 text-xs sm:text-sm text-gray-700 leading-relaxed">
              <p>
                <strong>
                  1. Strict On-Platform Communication &amp; No Off-Platform
                  Solicitation:
                </strong>{" "}
                All student interactions, mentorship sessions, assignment
                feedback, and scheduling must take place exclusively within DGG
                Academy. Sharing personal phone numbers, WhatsApp handles,
                private emails, or soliciting direct off-platform payments from
                learners is strictly prohibited and grounds for immediate
                removal.
              </p>
              <p>
                <strong>
                  2. Authentic Credentials, School &amp; Experience Accuracy:
                </strong>{" "}
                You confirm that your stated school/institution, qualifications,
                years of experience, and shipped career highlights are truthful
                and verifiable. Public tutor cards never display personal
                contact details.
              </p>
              <p>
                <strong>
                  3. Structured Module Delivery &amp; Assessment Integrity:
                </strong>{" "}
                Facilitators must deliver assigned modules according to DGG
                Academy&apos;s lesson structure, review student submissions
                fairly, and uphold strict grading standards so published
                certificates are trusted by employers.
              </p>
              <p>
                <strong>
                  4. Curriculum Confidentiality &amp; Intellectual Property:
                </strong>{" "}
                DGG Academy syllabi, assessment rubrics, student records, and
                internal teaching resources remain confidential proprietary
                assets of DGG Academy and may not be copied or
                distributed outside the platform.
              </p>
              <p>
                <strong>
                  5. Session Reliability &amp; Professional Conduct:
                </strong>{" "}
                Tutors are expected to honor scheduled 1-to-1 mentorship and
                cohort sessions punctually, maintain respectful academic
                conduct, and keep their faculty profile accurate for student
                matching.
              </p>
            </div>
          </div>

                    {!isDisabled && <AssessmentBooking />}

          {/* Agreement Form */}
          {!isDisabled && (
            <form onSubmit={handleAcceptTutorTerms} className="space-y-4 pt-1">
              <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-purple-50/40 p-4">
                <input
                  id="agree-tutor-terms-checkbox"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#512d7c] focus:ring-[#512d7c] cursor-pointer"
                />
                <label
                  htmlFor="agree-tutor-terms-checkbox"
                  className="text-xs sm:text-sm text-gray-800 cursor-pointer select-none"
                >
                  I confirm that I have read, understood, and agreed to the
                  Tutor &amp; Faculty Terms above and{" "}
                  <button
                    type="button"
                    onClick={() => setTermsModalOpen(true)}
                    className="font-bold text-[#512d7c] underline hover:text-[#3f2160] cursor-pointer"
                  >
                    DGG Academy&apos;s General Terms of Service
                  </button>
                  .
                </label>
              </div>

              {hasAcceptedTerms && (
                <div className="flex items-center gap-2 text-xs text-green-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <span>
                    Tutor Terms accepted on{" "}
                    {new Date(profile!.terms_accepted_at!).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })} —
                    Awaiting Academic Admin approval.
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || !agreed}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-xs sm:text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#f2b42c]" />
                  <span>
                    {submitting
                      ? "Saving..."
                      : hasAcceptedTerms
                      ? "Agreement saved"
                      : "I agree, send for review"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={checking}
                  onClick={() => {
                    setChecking(true);
                    setMessage(null);
                    setError(null);
                    void fetchTutorStatus(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-[#512d7c] ${
                      checking ? "animate-spin" : ""
                    }`}
                  />
                  <span>{checking ? "Checking..." : "Check Approval Status"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Responsive In-Page Modal Loading /terms?embed=1 */}
      {termsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[1px] p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutor-general-terms-modal-title"
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl h-[80dvh] sm:h-[82dvh] min-h-[380px] max-h-[820px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-gray-200 bg-gray-50 shrink-0">
              <h3
                id="tutor-general-terms-modal-title"
                className="text-sm sm:text-base font-bold text-[#512d7c]"
              >
                DGG Academy — Terms of Service
              </h3>
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                aria-label="Close Terms modal"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-200/70 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live /terms?embed=1 Page Inside Modal */}
            <div className="flex-1 min-h-0 overflow-hidden bg-white">
              <iframe
                src={TERMS_IFRAME_SRC}
                title="DGG Academy Terms of Service"
                className="w-full h-full border-0"
              />
            </div>

            {/* Modal Footer with Close & I Agree */}
            <div className="flex items-center justify-end gap-2.5 px-4 sm:px-6 py-3 border-t border-gray-200 bg-gray-50 shrink-0">
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="px-4 py-2 rounded-full border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 text-xs font-semibold transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleAgreeFromModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-xs font-bold transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#f2b42c]" />
                <span>I Agree</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}