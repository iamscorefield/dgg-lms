"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import InstallAppCard from "@/components/InstallAppCard";
import { createBrowser } from "@/lib/supabase-client";
import {
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  Briefcase,
  Award,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Plus,
  Trash2,
} from "lucide-react";
import { errorMessage } from "@/lib/errors";

type TutorProfile = {
  full_name: string;
  email: string;
  bio: string;
  expertise: string;
  avatar_url: string;
  role_title: string;
  track_slug: string;
  location: string;
  school_institution: string;
  qualifications: string;
  years_experience: string;
  faculty_badge_id: string;
  highlights: string[];
  modules_taught: string[];
  is_approved_faculty: boolean;
  created_at: string | null;
};

const TRACK_OPTIONS = [
  { value: "fullstack", label: "Full-Stack & Cloud Engineering" },
  { value: "business", label: "Business & CAC Compliance" },
  { value: "data-ai", label: "Data & AI Systems" },
  { value: "product", label: "Product & Digital Growth" },
];

function formatExperienceLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (lower.includes("year") || lower.includes("yr")) {
    return trimmed;
  }

  // If the user typed a number or range like "6" or "6+" or "3-5", format cleanly
  const match = trimmed.match(/^(\d+(?:\s*[-–]\s*\d+)?)\s*(\+?)$/);
  if (match) {
    const numPart = match[1].replace(/\s+/g, "");
    const plusPart = match[2] || "";
    const unit = numPart === "1" && !plusPart ? "year experience" : "years experience";
    return `${numPart}${plusPart} ${unit}`;
  }

  return `${trimmed} experience`;
}

export default function TutorProfilePage() {
  const supabase = createBrowser();
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Inputs for adding new list items
  const [newHighlight, setNewHighlight] = useState("");
  const [newModule, setNewModule] = useState("");

  const [profile, setProfile] = useState<TutorProfile>({
    full_name: "",
    email: "",
    bio: "",
    expertise: "",
    avatar_url: "",
    role_title: "",
    track_slug: "fullstack",
    location: "",
    school_institution: "",
    qualifications: "",
    years_experience: "",
    faculty_badge_id: "",
    highlights: [],
    modules_taught: [],
    is_approved_faculty: false,
    created_at: null,
  });

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      setUserId(session!.user.id);

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session!.user.id)
        .single();

      if (profileError) {
        console.error(profileError);
        setError("Failed to load profile");
        setLoading(false);
        return;
      }

      const rawQualifications = Array.isArray(data?.qualifications)
        ? data.qualifications.filter(Boolean).join(", ")
        : data?.qualifications ?? "";

      const rawSchool =
        data?.school_institution ??
        data?.institution_name ??
        "";

      setProfile({
        full_name: data?.full_name ?? "",
        email: data?.email ?? session!.user.email ?? "",
        bio: data?.bio ?? "",
        expertise: data?.expertise ?? "",
        avatar_url: data?.avatar_url ?? "",
        role_title: data?.role_title ?? "",
        track_slug: data?.track_slug ?? "fullstack",
        location: data?.location ?? "",
        school_institution: rawSchool,
        qualifications: rawQualifications,
        years_experience: data?.years_experience ?? "",
        faculty_badge_id: data?.faculty_badge_id ?? "",
        highlights: Array.isArray(data?.highlights) ? data.highlights : [],
        modules_taught: Array.isArray(data?.modules_taught)
          ? data.modules_taught
          : [],
        is_approved_faculty: Boolean(data?.is_approved_faculty),
        created_at: data?.created_at ?? null,
      });

      setLoading(false);
    }

    loadProfile();
  }, [supabase, router]);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setError("Profile photo must be smaller than 3MB.");
      return;
    }

    setUploadingAvatar(true);
    setError(null);
    setSuccess(null);

    try {
      const fileExt = file.name.split(".").pop() || "jpg";
      const filePath = `${userId}/avatar-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const publicUrl = publicUrlData.publicUrl;

      const { error: dbError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", userId);

      if (dbError) throw dbError;

      setProfile((prev) => ({ ...prev, avatar_url: publicUrl }));
      setSuccess("Profile photo updated!");
    } catch (err) {
      console.error(err);
      setError(errorMessage(err, "Failed to upload photo."));
    } finally {
      setUploadingAvatar(false);
    }
  }

  function addHighlight() {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      highlights: [...prev.highlights, trimmed],
    }));
    setNewHighlight("");
  }

  function removeHighlight(index: number) {
    setProfile((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, idx) => idx !== index),
    }));
  }

  function addModule() {
    const trimmed = newModule.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      modules_taught: [...prev.modules_taught, trimmed],
    }));
    setNewModule("");
  }

  function removeModule(index: number) {
    setProfile((prev) => ({
      ...prev,
      modules_taught: prev.modules_taught.filter((_, idx) => idx !== index),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    // Automatically capture any typed item the user forgot to click "+ Add" on
    const finalHighlights = newHighlight.trim()
      ? [...profile.highlights, newHighlight.trim()]
      : profile.highlights;
    const finalModules = newModule.trim()
      ? [...profile.modules_taught, newModule.trim()]
      : profile.modules_taught;

    const formattedExperience = formatExperienceLabel(profile.years_experience);

    try {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name.trim() || null,
          bio: profile.bio.trim() || null,
          expertise: profile.expertise.trim() || null,
          avatar_url: profile.avatar_url.trim() || null,
          role_title: profile.role_title.trim() || null,
          track_slug: profile.track_slug || "fullstack",
          location: profile.location.trim() || null,
          school_institution: profile.school_institution.trim() || null,
          qualifications: profile.qualifications.trim() || null,
          years_experience: formattedExperience || null,
          highlights: finalHighlights,
          modules_taught: finalModules,
        })
        .eq("id", session!.user.id);

      if (updateError) {
        console.error(updateError);
        throw new Error(updateError.message || "Failed to update profile");
      }

      setProfile((prev) => ({
        ...prev,
        years_experience: formattedExperience,
        highlights: finalHighlights,
        modules_taught: finalModules,
      }));
      setNewHighlight("");
      setNewModule("");
      setSuccess("Profile saved.");
      setIsEditing(false);
    } catch (err) {
      setError(errorMessage(err, "Something went wrong"));
    } finally {
      setSaving(false);
    }
  }

  const initials =
    (profile.full_name && profile.full_name.charAt(0).toUpperCase()) ||
    (profile.email && profile.email.charAt(0).toUpperCase()) ||
    "T";

  const trackLabel =
    TRACK_OPTIONS.find((t) => t.value === profile.track_slug)?.label ||
    "Full-Stack & Cloud Engineering";

  const skillTags = profile.expertise
    ? profile.expertise
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const qualificationItems = profile.qualifications
    ? profile.qualifications
        .split(",")
        .map((q) => q.trim())
        .filter(Boolean)
    : [];

  const displayExperience = formatExperienceLabel(profile.years_experience);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="tutor" />
        <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-6 lg:p-10">
          <p className="text-sm text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-6 lg:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 max-w-3xl">
          <div>
            <h1 className="text-3xl font-bold text-[#512d7c]">
              My Tutor Profile
            </h1>
            <p className="text-sm text-gray-700 max-w-2xl mt-1">
              Keep your school, qualifications, skills, career highlights and the modules you teach up to date. All messages with students stay on DGG Academy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsEditing((prev) => !prev);
              setSuccess(null);
              setError(null);
            }}
            className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full border transition shrink-0 cursor-pointer ${
              isEditing
                ? "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                : "border-[#512d7c] bg-[#512d7c] text-white hover:bg-[#3f2160]"
            }`}
          >
            {isEditing ? "Cancel edit" : "Edit profile"}
          </button>
        </div>

        <div className="max-w-3xl">
          <InstallAppCard />
        </div>

        {/* Homepage Publication Status Banner */}
        <div
          className={`max-w-3xl rounded-2xl border px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm ${
            profile.is_approved_faculty
              ? "bg-green-50 border-green-200 text-green-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-2.5 font-semibold">
            {profile.is_approved_faculty ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                <span>Approved &amp; Live on DGG Academy Homepage</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Pending Admin Review — Complete or update your details anytime
                  for homepage listing
                </span>
              </>
            )}
          </div>
          {profile.faculty_badge_id && (
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 border border-current/20">
              ID: {profile.faculty_badge_id}
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6 sm:p-8 max-w-3xl space-y-6">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-2.5 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Top Identity & Avatar Upload (No Phone/Email/External Channels) */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative h-20 w-20 rounded-full bg-[#512d7c] text-white flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0 ring-4 ring-purple-50">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || "Tutor avatar"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xl font-bold text-[#512d7c]">
                  {profile.full_name || "Tutor"}
                </p>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#f2b42c]/25 text-[#512d7c]">
                  {trackLabel}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-800 mt-0.5">
                {profile.role_title || "Role title not set"}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-600 mt-2">
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#512d7c]" />
                    {profile.location}
                  </span>
                )}
                {profile.school_institution && (
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-[#512d7c]" />
                    {profile.school_institution}
                  </span>
                )}
                {displayExperience && (
                  <span className="inline-flex items-center gap-1 font-medium text-gray-800">
                    <Briefcase className="w-3.5 h-3.5 text-[#512d7c]" />
                    {displayExperience}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-800 cursor-pointer transition">
                <Camera className="w-4 h-4 text-[#512d7c]" />
                <span>
                  {uploadingAvatar ? "Uploading..." : "Upload Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Read-Only Preview of Public Faculty Modal Data */}
          {!isEditing && (
            <div className="space-y-5 text-sm text-gray-800 border-t border-gray-100 pt-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-1.5">
                  Teaching bio
                </p>
                <p className="leading-relaxed">
                  {profile.bio || "No bio added yet."}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2">
                  Skills
                </p>
                {skillTags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skillTags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-purple-50 text-[#512d7c] text-xs font-semibold border border-purple-100"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Not specified</p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#f2b42c]" />
                  Academic Background &amp; Qualifications
                </p>
                {profile.school_institution || qualificationItems.length > 0 ? (
                  <div className="space-y-2">
                    {profile.school_institution && (
                      <p className="text-xs sm:text-sm text-gray-800">
                        <span className="font-semibold text-[#512d7c]">
                          School / Institution:
                        </span>{" "}
                        {profile.school_institution}
                      </p>
                    )}
                    {qualificationItems.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {qualificationItems.map((qual) => (
                          <span
                            key={qual}
                            className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-semibold border border-amber-200/80"
                          >
                            {qual}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">
                    No school or qualifications added yet.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#f2b42c]" />
                  Career Highlights
                </p>
                {profile.highlights.length > 0 ? (
                  <ul className="space-y-1.5 list-disc pl-5 text-gray-800">
                    {profile.highlights.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">
                    No career highlights added yet. Click &ldquo;Edit Faculty
                    Profile&rdquo; to add bullet points.
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#f2b42c]" />
                  Courses &amp; Modules I Teach
                </p>
                {profile.modules_taught.length > 0 ? (
                  <ul className="space-y-1.5 list-disc pl-5 text-gray-800">
                    {profile.modules_taught.map((mod, idx) => (
                      <li key={idx}>{mod}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">
                    No supervised modules listed yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Edit Form (Editable Anytime) */}
          {isEditing && (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 text-sm border-t border-gray-100 pt-5"
            >
              <div className="rounded-xl bg-purple-50/50 border border-purple-100 px-4 py-2.5 text-xs text-gray-700">
                You can update your faculty profile anytime. For safety and
                compliance, phone numbers, emails, and external chat handles are
                not displayed on public tutor profiles—all learner sessions and
                messages stay on DGG Academy.
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-page-f1" className="block text-xs font-semibold text-gray-700">
                    Full Name
                  </label>
                  <input id="profile-page-f1"
                    type="text"
                    required
                    value={profile.full_name}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, full_name: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Alice Bello"
                  />
                </div>

                <div>
                  <label htmlFor="profile-page-f2" className="block text-xs font-semibold text-gray-700">
                    Faculty Role / Title
                  </label>
                  <input id="profile-page-f2"
                    type="text"
                    required
                    value={profile.role_title}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, role_title: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Lead Hunter, Appointment Setter & Sales Development Expert"
                  />
                </div>

                <div>
                  <label htmlFor="profile-page-f3" className="block text-xs font-semibold text-gray-700">
                    Primary Teaching Track
                  </label>
                  <select id="profile-page-f3"
                    value={profile.track_slug}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, track_slug: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white focus:border-[#512d7c] focus:ring-[#512d7c]"
                  >
                    {TRACK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="profile-page-f4" className="block text-xs font-semibold text-gray-700">
                    Location (City, Country)
                  </label>
                  <input id="profile-page-f4"
                    type="text"
                    required
                    value={profile.location}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, location: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Lagos, Nigeria"
                  />
                </div>

                <div>
                  <label htmlFor="profile-page-f5" className="block text-xs font-semibold text-gray-700">
                    School / University / Institution
                  </label>
                  <input id="profile-page-f5"
                    type="text"
                    value={profile.school_institution}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        school_institution: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. University of Lagos"
                  />
                </div>

                <div>
                  <label htmlFor="profile-page-f6" className="block text-xs font-semibold text-gray-700">
                    Years of Experience
                  </label>
                  <input id="profile-page-f6"
                    type="text"
                    required
                    value={profile.years_experience}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        years_experience: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. 6 years experience"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="profile-page-f7" className="block text-xs font-semibold text-gray-700">
                    Qualifications &amp; Certifications (comma separated)
                  </label>
                  <input id="profile-page-f7"
                    type="text"
                    value={profile.qualifications}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        qualifications: e.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. B.Sc., Certified Outbound SDR Specialist, CRM Pipeline Lead"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="profile-page-f8" className="block text-xs font-semibold text-gray-700">
                    Core Expertise / Skills (comma separated)
                  </label>
                  <input id="profile-page-f8"
                    type="text"
                    required
                    value={profile.expertise}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, expertise: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Lead Generation, LinkedIn Outreach, Appointment Setting"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-page-f9" className="block text-xs font-semibold text-gray-700">
                  Teaching bio
                </label>
                <textarea id="profile-page-f9"
                  required
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                  rows={4}
                  placeholder="Tell students about your work experience, what you've built and how you teach."
                />
              </div>

              {/* Dynamic List: Key Career Highlights */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Career Highlights (add one at a time)
                </label>
                <div className="flex gap-2">
                  <input
                    aria-label="New career highlight"
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Generated 100 verified leads in one week for a Texas hotel"
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-purple-50 text-[#512d7c] font-semibold text-xs border border-purple-200 hover:bg-purple-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                {profile.highlights.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {profile.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-800 border border-gray-200"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => removeHighlight(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          aria-label="Remove highlight"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Dynamic List: Modules Supervised */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Courses &amp; Modules You Teach
                </label>
                <div className="flex gap-2">
                  <input
                    aria-label="New course or module you teach"
                    type="text"
                    value={newModule}
                    onChange={(e) => setNewModule(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addModule();
                      }
                    }}
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Lead Generation & Prospect Research"
                  />
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-purple-50 text-[#512d7c] font-semibold text-xs border border-purple-200 hover:bg-purple-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
                {profile.modules_taught.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {profile.modules_taught.map((mod, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-800 border border-gray-200"
                      >
                        <span>{mod}</span>
                        <button
                          type="button"
                          onClick={() => removeModule(idx)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                          aria-label="Remove module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-7 py-2.5 bg-[#512d7c] text-xs sm:text-sm font-semibold text-white rounded-full hover:bg-[#3f2160] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {saving ? "Saving..." : "Save profile"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}