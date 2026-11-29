"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
};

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
    if (isManualRefresh) {
      setChecking(true);
      setMessage(null);
      setError(null);
    }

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
        "id, full_name, email, role, status, status_reason, terms_accepted_at, faculty_badge_id, is_approved_faculty"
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
          "Your Faculty Terms acceptance is on file. Your tutor application is still awaiting Academic Admin approval."
        );
      }
    }

    setLoading(false);
    setChecking(false);
  }

  useEffect(() => {
    fetchTutorStatus(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAcceptTutorTerms(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;

    if (!agreed) {
      setError(
        "Please check the box confirming you have read and agreed to DGG Academy's Tutor & Faculty Terms of Service."
      );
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
        "Tutor & Faculty Terms acceptance recorded. Your profile is queued for Academic Admin verification."
      );
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to record Tutor Terms acceptance.");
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
    await supabase.auth.signOut();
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
                  ? "Your tutor workspace access is currently restricted by administration."
                  : "Before accessing your Tutor Dashboard or appearing in the DGG Academy faculty directory, please review and accept our Tutor & Facilitator Terms of Engagement."}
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
                  General Terms for full platform-wide policies.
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
                certificates carry genuine accreditation value.
              </p>
              <p>
                <strong>
                  4. Curriculum Confidentiality &amp; Intellectual Property:
                </strong>{" "}
                DGG Academy syllabi, assessment rubrics, student records, and
                internal teaching resources remain confidential proprietary
                assets of D-Global Growthfield and may not be copied or
                distributed outside the platform.
              </p>
              <p>
                <strong>
                  5. Session Reliability &amp; Professional Conduct:
                </strong>{" "}
                Tutors are expected to honor scheduled 1-on-1 mentorship and
                cohort sessions punctually, maintain respectful academic
                conduct, and keep their faculty profile accurate for student
                matching.
              </p>
            </div>
          </div>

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
                    {new Date(profile!.terms_accepted_at!).toLocaleString()} —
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
                      ? "Recording Agreement..."
                      : hasAcceptedTerms
                      ? "Tutor Agreement Confirmed"
                      : "I Agree & Submit for Admin Review"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={checking}
                  onClick={() => fetchTutorStatus(true)}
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

      {/* ~50%-Scale In-Page General Terms Modal */}
      {termsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[1px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutor-general-terms-modal-title"
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl h-[52vh] min-h-[340px] max-h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-gray-50 shrink-0">
              <div>
                <h3
                  id="tutor-general-terms-modal-title"
                  className="text-sm sm:text-base font-bold text-[#512d7c]"
                >
                  DGG Academy — General Terms of Service &amp; Policies
                </h3>
                <p className="text-[11px] text-gray-500">
                  General platform terms overview (distinct from the 5-point
                  Tutor &amp; Faculty Terms).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                aria-label="Close General Terms modal"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-200/70 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 text-xs sm:text-sm text-gray-700 leading-relaxed">
              <p>
                <strong>General Platform Scope:</strong> D-Global Growthfield
                operates the DGG Academy Learning Management System for
                students, facilitators/tutors, and program participants. All
                users must act lawfully, honestly, and respectfully across all
                workspaces and sessions.
              </p>
              <p>
                <strong>Platform-Only Operations &amp; Records:</strong> Core
                program records—including enrollment status, module progression,
                lesson assessments, attendance/activity logs, and published
                credentials—are maintained within the DGG Academy environment.
              </p>
              <p>
                <strong>Intellectual Property &amp; Fair Use:</strong> All
                training materials, frameworks, code/project templates, and
                media remain protected intellectual property of D-Global
                Growthfield or their respective rights holders and may not be
                copied or distributed without authorization.
              </p>
              <p>
                <strong>Account Review &amp; Enforcement:</strong> DGG Academy
                reserves the right to review, approve, suspend, or revoke
                accounts that violate platform policies, submit inaccurate
                information, or compromise academic integrity.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 px-5 py-3 border-t border-gray-200 bg-gray-50 shrink-0">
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