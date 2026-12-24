"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Briefcase,
  Award,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  X,
  UserCheck,
  Calendar,
} from "lucide-react";

export type PublicTutorProfile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string;
  expertise: string;
  role_title: string;
  track_slug: string;
  location: string;
  school_institution: string | null;
  qualifications: string[];
  years_experience: string;
  faculty_badge_id: string;
  highlights: string[];
  modules_taught: string[];
};

const TRACK_FILTERS = [
  { key: "all", label: "All Faculty" },
  { key: "fullstack", label: "Full-Stack & Cloud" },
  { key: "business", label: "Business & CAC Compliance" },
  { key: "data-ai", label: "Data & AI Systems" },
  { key: "product", label: "Product & Digital Growth" },
];

export default function TutorsSectionClient({
  tutors,
}: {
  tutors: PublicTutorProfile[];
}) {
  const [selectedTrack, setSelectedTrack] = useState("all");
  const [activeTutor, setActiveTutor] = useState<PublicTutorProfile | null>(
    null
  );

  const filteredTutors =
    selectedTrack === "all"
      ? tutors
      : tutors.filter((t) => t.track_slug === selectedTrack);

  return (
    <section
      id="tutors"
      className="py-20 bg-white border-t border-gray-200"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#512d7c] bg-[#f2b42c]/25 px-3 py-1 rounded-full mb-3">
            Verified DGG Faculty
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#512d7c]">
            Learn From Practitioners &amp; Track Leads
          </h2>
          <p className="text-gray-800 mt-3 text-sm sm:text-base">
            Sign up and enroll in your chosen course on DGG Academy, and our
            Academic Admin team will match and assign you to a verified lead
            facilitator in your field. Click any profile to inspect their
            credentials.
          </p>
        </div>

        {/* Track Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {TRACK_FILTERS.map((tab) => {
            const active = selectedTrack === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedTrack(tab.key)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#512d7c] text-white shadow"
                    : "bg-gray-50 text-gray-800 border border-gray-200 hover:border-[#512d7c]/40"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Faculty Cards Grid */}
        <div data-swipe="right tilt" className="dgg-swipe grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTutors.map((tutor) => {
            const skills = tutor.expertise
              ? tutor.expertise
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 4)
              : [];
            const initial = tutor.full_name.charAt(0).toUpperCase() || "T";

            return (
              <div
                key={tutor.id}
                onClick={() => setActiveTutor(tutor)}
                className="group cursor-pointer bg-gray-50 hover:bg-white rounded-2xl p-6 shadow border border-gray-100 hover:border-[#512d7c]/30 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-16 w-16 rounded-full bg-[#512d7c] text-white flex items-center justify-center text-xl font-bold overflow-hidden shrink-0">
                      {tutor.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={tutor.avatar_url}
                          alt={tutor.full_name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-[#512d7c] truncate">
                        {tutor.full_name}
                      </h3>
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {tutor.role_title}
                      </p>
                      <p className="text-[11px] font-mono text-[#512d7c]/80 mt-0.5">
                        {tutor.faculty_badge_id}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-gray-600 mb-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#512d7c]" />
                      {tutor.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                      <Briefcase className="w-3.5 h-3.5 text-[#512d7c]" />
                      {tutor.years_experience}
                    </span>
                    {tutor.school_institution && (
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-[#512d7c]" />
                        {tutor.school_institution}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-800 line-clamp-3 leading-relaxed mb-4">
                    {tutor.bio}
                  </p>

                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full bg-white text-[#512d7c] border border-purple-100 text-[11px] font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-200/80 flex items-center justify-between text-xs font-bold text-[#512d7c]">
                  <span>View Full Profile &amp; Modules</span>
                  <span className="text-[#f2b42c] group-hover:translate-x-0.5 transition-transform">
                    →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tutor Detail Modal */}
      {activeTutor && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setActiveTutor(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-[#512d7c] text-white flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0">
                  {activeTutor.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeTutor.avatar_url}
                      alt={activeTutor.full_name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{activeTutor.full_name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-[#512d7c]">
                    {activeTutor.full_name}
                  </h3>
                  <p className="text-sm font-semibold text-gray-800">
                    {activeTutor.role_title}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#512d7c]" />
                      {activeTutor.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                      <Briefcase className="w-3.5 h-3.5 text-[#512d7c]" />
                      {activeTutor.years_experience}
                    </span>
                    {activeTutor.school_institution && (
                      <span className="inline-flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-[#512d7c]" />
                        {activeTutor.school_institution}
                      </span>
                    )}
                    <span className="font-mono font-semibold text-[#512d7c]">
                      {activeTutor.faculty_badge_id}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTutor(null)}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-100 cursor-pointer"
                aria-label="Close profile modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-1.5">
                About &amp; Teaching Approach
              </h4>
              <p className="text-sm text-gray-800 leading-relaxed">
                {activeTutor.bio}
              </p>
            </div>

            {(activeTutor.school_institution ||
              activeTutor.qualifications.length > 0) && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#f2b42c]" />
                  Academic Background &amp; Qualifications
                </h4>
                {activeTutor.school_institution && (
                  <p className="text-sm text-gray-800 mb-2">
                    <span className="font-semibold text-[#512d7c]">
                      Institution:
                    </span>{" "}
                    {activeTutor.school_institution}
                  </p>
                )}
                {activeTutor.qualifications.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activeTutor.qualifications.map((qual, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200/80 text-xs font-semibold"
                      >
                        {qual}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTutor.highlights.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#f2b42c]" />
                  Verified Career Highlights
                </h4>
                <ul className="space-y-1.5 list-disc pl-5 text-sm text-gray-800">
                  {activeTutor.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTutor.modules_taught.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#f2b42c]" />
                  Courses &amp; Modules They Teach
                </h4>
                <ul className="space-y-1.5 list-disc pl-5 text-sm text-gray-800">
                  {activeTutor.modules_taught.map((mod, idx) => (
                    <li key={idx}>{mod}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-purple-50 border border-purple-100 p-4 text-xs text-gray-800">
              <strong className="text-[#512d7c]">
                Strict On-Platform Communication &amp; Admin Assignment:
              </strong>{" "}
              All learner-tutor interactions, live sessions, and mentorship
              requests take place exclusively within DGG Academy. Direct phone
              numbers, emails, and external messaging channels are never shared.
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/signup"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#512d7c] hover:bg-[#3f2160] text-white text-sm font-bold transition"
              >
                <UserCheck className="w-4 h-4 text-[#f2b42c]" />
                <span>Sign Up &amp; Enroll Now</span>
              </Link>
              <Link
                href={`/mentorship-request?tutor=${encodeURIComponent(
                  activeTutor.id
                )}&track=${encodeURIComponent(activeTutor.track_slug)}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#512d7c] text-[#512d7c] hover:bg-purple-50 text-sm font-bold transition"
              >
                <Calendar className="w-4 h-4" />
                <span>Request 1-to-1 Mentorship Session</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}