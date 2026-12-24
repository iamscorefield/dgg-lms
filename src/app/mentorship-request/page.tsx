"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createBrowser } from "@/lib/supabase-client";
import { CheckCircle2, Calendar, ArrowLeft } from "lucide-react";
import { errorMessage } from "@/lib/errors";

type TutorSummary = {
  id: string | null;
  full_name: string | null;
  role_title: string | null;
  track_slug: string | null;
  location: string | null;
  avatar_url: string | null;
};

function MentorshipRequestForm() {
  const searchParams = useSearchParams();
  const tutorId = searchParams.get("tutor") || "";
  const trackParam = searchParams.get("track") || "fullstack";

  const supabase = createBrowser();

  const [tutor, setTutor] = useState<TutorSummary | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [trackSlug, setTrackSlug] = useState(trackParam);
  const [preferredSchedule, setPreferredSchedule] = useState("");
  const [learningGoal, setLearningGoal] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Follow the ?track= link if it changes (adjusted during render).
  const [syncedTrack, setSyncedTrack] = useState(trackParam);
  if (syncedTrack !== trackParam) {
    setSyncedTrack(trackParam);
    setTrackSlug(trackParam);
  }

  useEffect(() => {
    async function loadTutor() {
      if (!tutorId) return;
      const { data } = await supabase
        .from("profile_cards")
        .select("id, full_name, role_title, track_slug, location, avatar_url")
        .eq("id", tutorId)
        .single();

      if (data) {
        setTutor(data);
        if (data.track_slug) setTrackSlug(data.track_slug);
      }
    }
    loadTutor();
  }, [tutorId, supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/mentorship-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tutorId: tutorId || null,
          trackSlug: trackSlug || null,
          name: studentName.trim(),
          email: studentEmail.trim(),
          phone: studentPhone.trim(),
          schedule: preferredSchedule.trim(),
          goal: learningGoal.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not submit your mentorship request.");
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError(errorMessage(err, "Could not submit your mentorship request."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-14 px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/#tutors"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#512d7c] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Faculty &amp; Courses
        </Link>

        <div className="bg-white rounded-2xl shadow p-6 sm:p-8 space-y-6">
          <div className="border-b border-gray-100 pb-4">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#512d7c] bg-[#f2b42c]/25 px-3 py-1 rounded-full mb-2">
              On-Platform 1-to-1 Mentorship
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
              Request a 1-to-1 Mentorship Session
            </h1>
            <p className="text-sm text-gray-700 mt-1">
              All mentorship requests are reviewed, scheduled, and billed
              centrally by DGG Academy so your session and payment stay
              protected.
            </p>
          </div>

          {tutor && (
            <div className="flex items-center gap-3.5 rounded-xl bg-purple-50 border border-purple-100 p-4">
              {tutor.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tutor.avatar_url}
                  alt={tutor.full_name || "Tutor"}
                  className="h-12 w-12 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-[#512d7c] text-white flex items-center justify-center font-bold shrink-0">
                  {(tutor.full_name || "T").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#512d7c]">
                  Requested Facilitator
                </p>
                <p className="text-base font-bold text-gray-900">
                  {tutor.full_name}
                </p>
                <p className="text-xs text-gray-700">
                  {tutor.role_title || "Track Lead"}
                  {tutor.location ? ` • ${tutor.location}` : ""}
                </p>
              </div>
            </div>
          )}

          {submitted ? (
            <div className="rounded-xl bg-green-50 border border-green-200 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto" />
              <h2 className="text-lg font-bold text-green-900">
                Mentorship Request Received
              </h2>
              <p className="text-sm text-green-800">
                Our DGG Academic Admin team has logged your 1-to-1 request for{" "}
                <strong>{tutor?.full_name || "your selected track"}</strong> and
                will reach out via email/WhatsApp with confirmed slots and
                Paystack invoice details.
              </p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#512d7c] text-white text-xs sm:text-sm font-semibold"
                >
                  Return to Homepage
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                    placeholder="e.g. Dapo Bello"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                    placeholder="080..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Focus Track
                  </label>
                  <select
                    value={trackSlug}
                    onChange={(e) => setTrackSlug(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
                  >
                    <option value="fullstack">Full-Stack &amp; Cloud</option>
                    <option value="business">Business &amp; CAC Compliance</option>
                    <option value="data-ai">Data &amp; AI Systems</option>
                    <option value="product">Product &amp; Digital Growth</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Preferred Days / Time Window (WAT)
                </label>
                <input
                  type="text"
                  value={preferredSchedule}
                  onChange={(e) => setPreferredSchedule(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="e.g. Weekdays after 5:00 PM or Saturday mornings"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  What do you want to achieve in your 1-to-1 session?
                </label>
                <textarea
                  required
                  rows={4}
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Share your current level, project/business goal, or specific topics you want reviewed."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-sm font-bold disabled:opacity-60"
              >
                <Calendar className="w-4 h-4 text-[#f2b42c]" />
                <span>
                  {submitting ? "Submitting..." : "Submit Mentorship Request"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function MentorshipRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm text-gray-600">
          Loading mentorship request form...
        </div>
      }
    >
      <MentorshipRequestForm />
    </Suspense>
  );
}