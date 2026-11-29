"use client";

import { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import {
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  Briefcase,
  Award,
  BookOpen,
  Plus,
  Trash2,
} from "lucide-react";

type TutorProfile = {
  full_name: string;
  email: string;
  bio: string;
  expertise: string;
  avatar_url: string;
  role_title: string;
  track_slug: string;
  location: string;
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

export default function TutorProfilePage() {
  const supabase = createBrowser();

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
        redirect("/login");
      }

      setUserId(session!.user.id);

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select(
          "full_name, email, bio, expertise, avatar_url, role_title, track_slug, location, years_experience, faculty_badge_id, highlights, modules_taught, is_approved_faculty, created_at"
        )
        .eq("id", session!.user.id)
        .single();

      if (profileError) {
        console.error(profileError);
        setError("Failed to load profile");
        setLoading(false);
        return;
      }

      setProfile({
        full_name: data?.full_name ?? "",
        email: data?.email ?? session!.user.email ?? "",
        bio: data?.bio ?? "",
        expertise: data?.expertise ?? "",
        avatar_url: data?.avatar_url ?? "",
        role_title: data?.role_title ?? "",
        track_slug: data?.track_slug ?? "fullstack",
        location: data?.location ?? "",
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
  }, [supabase]);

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
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to upload photo.");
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
      redirect("/login");
    }

    // Automatically capture any typed item the user forgot to click "+ Add" on
    const finalHighlights = newHighlight.trim()
      ? [...profile.highlights, newHighlight.trim()]
      : profile.highlights;
    const finalModules = newModule.trim()
      ? [...profile.modules_taught, newModule.trim()]
      : profile.modules_taught;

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
          years_experience: profile.years_experience.trim() || null,
          highlights: finalHighlights,
          modules_taught: finalModules,
        })
        .eq("id", session!.user.id);

      if (updateError) {
        console.error(updateError);
        throw new Error("Failed to update profile");
      }

      setProfile((prev) => ({
        ...prev,
        highlights: finalHighlights,
        modules_taught: finalModules,
      }));
      setNewHighlight("");
      setNewModule("");
      setSuccess("Faculty profile updated successfully.");
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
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

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar role="tutor" />
        <div className="flex-1 lg:ml-64 p-6 lg:p-10">
          <p className="text-sm text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 lg:ml-64 p-6 lg:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 max-w-3xl">
          <div>
            <h1 className="text-3xl font-bold text-[#512d7c]">
              Tutor Faculty Profile
            </h1>
            <p className="text-sm text-gray-700 max-w-2xl mt-1">
              Complete your verified teaching credentials, career highlights,
              and supervised modules for your DGG Academy faculty card.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsEditing((prev) => !prev);
              setSuccess(null);
              setError(null);
            }}
            className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full border transition shrink-0 ${
              isEditing
                ? "border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                : "border-[#512d7c] bg-[#512d7c] text-white hover:bg-[#3f2160]"
            }`}
          >
            {isEditing ? "Cancel edit" : "Edit Faculty Profile"}
          </button>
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
                  Pending Admin Review — Complete your details below for
                  homepage listing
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

          {/* Top Identity & Avatar Upload */}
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
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-1.5">
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#512d7c]" />
                    {profile.location}
                  </span>
                )}
                {profile.years_experience && (
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-[#512d7c]" />
                    {profile.years_experience}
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
                  Executive Teaching Bio
                </p>
                <p className="leading-relaxed">
                  {profile.bio || "No bio added yet."}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#512d7c] mb-2">
                  Core Expertise &amp; Stack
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
                  <Award className="w-4 h-4 text-[#f2b42c]" />
                  Verified Career Highlights &amp; Shipped Systems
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
                  Courses &amp; Modules Supervised on DGG LMS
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

          {/* Edit Form */}
          {isEditing && (
            <form
              onSubmit={handleSubmit}
              className="space-y-5 text-sm border-t border-gray-100 pt-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.full_name}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, full_name: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Scorefield Bello"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Faculty Role / Title
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.role_title}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, role_title: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Lead Full-Stack & Cloud Architect"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Primary Teaching Track
                  </label>
                  <select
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
                  <label className="block text-xs font-semibold text-gray-700">
                    Location (City, Country)
                  </label>
                  <input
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
                  <label className="block text-xs font-semibold text-gray-700">
                    Years of Experience
                  </label>
                  <input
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
                    placeholder="e.g. 6+ Years Experience"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700">
                    Core Expertise / Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.expertise}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, expertise: e.target.value }))
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                    placeholder="e.g. Next.js, Node.js, Supabase, Cloud"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Executive Teaching Bio
                </label>
                <textarea
                  required
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, bio: e.target.value }))
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#512d7c] focus:ring-[#512d7c]"
                  rows={4}
                  placeholder="Summarize your industry experience, systems built, and mentoring approach."
                />
              </div>

              {/* Dynamic List: Key Career Highlights */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Verified Career Highlights &amp; Shipped Systems (List)
                </label>
                <div className="flex gap-2">
                  <input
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
                    placeholder="e.g. Architected multi-tenant SaaS & LMS platforms serving 5,000+ users"
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-purple-50 text-[#512d7c] font-semibold text-xs border border-purple-200 hover:bg-purple-100"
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
                          className="text-red-500 hover:text-red-700 p-1"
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
                  Courses &amp; Modules Supervised on DGG LMS (List)
                </label>
                <div className="flex gap-2">
                  <input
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
                    placeholder="e.g. Full-Stack Web Engineering (Basic → Advance)"
                  />
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-purple-50 text-[#512d7c] font-semibold text-xs border border-purple-200 hover:bg-purple-100"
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
                          className="text-red-500 hover:text-red-700 p-1"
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
                  className="w-full sm:w-auto px-7 py-2.5 bg-[#512d7c] text-xs sm:text-sm font-semibold text-white rounded-full hover:bg-[#3f2160] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? "Saving..." : "Save Faculty Profile"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}