"use client";

import { useState } from "react";
import { createBrowser } from "@/lib/supabase-client";
import { TutorStatusActions } from "./TutorStatusActions";

export type TutorRowClientProps = {
  tutor: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    phone: string | null;
    department: string | null;
    role_title?: string | null;
    track_slug?: string | null;
    location?: string | null;
    years_experience?: string | null;
    faculty_badge_id?: string | null;
    is_approved_faculty?: boolean | null;
    highlights?: string[] | null;
    modules_taught?: string[] | null;
    bio: string | null;
    expertise: string | null;
    created_at: string | null;
    status: "active" | "disabled" | "under_review" | null;
    status_reason: string | null;
    last_login_at: string | null;
  };
};

export function TutorRowClient({ tutor }: TutorRowClientProps) {
  const supabase = createBrowser();
  const [open, setOpen] = useState(false);
  const [approved, setApproved] = useState<boolean>(
    Boolean(tutor.is_approved_faculty)
  );
  const [badgeId, setBadgeId] = useState<string>(tutor.faculty_badge_id ?? "");
  const [savingFaculty, setSavingFaculty] = useState(false);

  const joined = tutor.created_at
    ? new Date(tutor.created_at).toLocaleDateString()
    : "—";
  const lastLogin = tutor.last_login_at
    ? new Date(tutor.last_login_at).toLocaleString()
    : "—";

  const status = tutor.status || "active";
  const statusLabel = status === "active" ? "Active" : "Disabled";
  const statusColor =
    status === "active"
      ? "bg-green-50 text-green-700 border-green-100"
      : "bg-red-50 text-red-700 border-red-100";

  async function handleToggleHomepage(nextValue: boolean) {
    setSavingFaculty(true);
    const computedBadge =
      nextValue && !badgeId.trim()
        ? `DGG-FAC-${tutor.id.slice(0, 4).toUpperCase()}`
        : badgeId.trim() || null;

    const { error } = await supabase
      .from("profiles")
      .update({
        is_approved_faculty: nextValue,
        faculty_badge_id: computedBadge,
      })
      .eq("id", tutor.id);

    if (!error) {
      setApproved(nextValue);
      if (computedBadge) setBadgeId(computedBadge);
    }
    setSavingFaculty(false);
  }

  async function handleSaveBadgeId() {
    setSavingFaculty(true);
    await supabase
      .from("profiles")
      .update({ faculty_badge_id: badgeId.trim() || null })
      .eq("id", tutor.id);
    setSavingFaculty(false);
  }

  return (
    <>
      {/* table row */}
      <tr className="border-t last:border-b-0 hover:bg-gray-50">
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {tutor.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tutor.avatar_url}
                alt={tutor.full_name || "Tutor avatar"}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-[#f2b42c] flex items-center justify-center text-xs font-semibold text-black">
                {tutor.full_name
                  ? tutor.full_name.charAt(0).toUpperCase()
                  : "T"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-medium">
                {tutor.full_name || "Unnamed tutor"}
              </span>
              {tutor.role_title && (
                <span className="text-[11px] font-semibold text-[#512d7c]">
                  {tutor.role_title}
                </span>
              )}
              {tutor.bio && (
                <span className="text-[11px] text-gray-500 line-clamp-1">
                  {tutor.bio}
                </span>
              )}
            </div>
          </div>
        </td>
        <td className="px-4 py-3">{tutor.expertise || "Not set"}</td>
        <td className="px-4 py-3">
          <div>{tutor.department || tutor.track_slug || "—"}</div>
          {tutor.location && (
            <div className="text-[11px] text-gray-500">{tutor.location}</div>
          )}
        </td>
        <td className="px-4 py-3">{tutor.phone || "—"}</td>
        <td className="px-4 py-3">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              disabled={savingFaculty}
              onClick={() => handleToggleHomepage(!approved)}
              className={`w-fit rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                approved
                  ? "bg-purple-50 text-[#512d7c] border-purple-200 hover:bg-purple-100"
                  : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
              }`}
            >
              {approved ? "Live on Home ✓" : "Approve for Home"}
            </button>
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={badgeId}
                onChange={(e) => setBadgeId(e.target.value)}
                placeholder="DGG-FAC-001"
                className="w-24 rounded border border-gray-200 px-1.5 py-0.5 text-[11px] font-mono"
              />
              <button
                type="button"
                disabled={savingFaculty}
                onClick={handleSaveBadgeId}
                className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 hover:bg-gray-200"
              >
                Save
              </button>
            </div>
          </div>
        </td>
        <td className="px-4 py-3">{joined}</td>
        <td className="px-4 py-3">{lastLogin}</td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusColor}`}
          >
            {statusLabel}
          </span>
          {tutor.status_reason && (
            <div className="text-[11px] text-gray-500 mt-1 line-clamp-2">
              {tutor.status_reason}
            </div>
          )}
        </td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            className="text-xs font-semibold text-[#512d7c] hover:underline mr-3"
            onClick={() => setOpen(true)}
          >
            View
          </button>
          <TutorStatusActions tutorId={tutor.id} status={tutor.status} />
        </td>
      </tr>

      {/* profile modal */}
      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-lg w-full max-h-[88vh] overflow-y-auto relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-lg"
            >
              ×
            </button>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                {tutor.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tutor.avatar_url}
                    alt={tutor.full_name || "Tutor avatar"}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-[#f2b42c] flex items-center justify-center text-sm font-semibold text-black">
                    {tutor.full_name
                      ? tutor.full_name.charAt(0).toUpperCase()
                      : "T"}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-bold text-base text-[#512d7c]">
                    {tutor.full_name || "Unnamed tutor"}
                  </span>
                  {tutor.role_title && (
                    <span className="text-xs font-semibold text-gray-800">
                      {tutor.role_title}
                    </span>
                  )}
                  <span className="text-[11px] text-gray-500">
                    Track: {tutor.track_slug || "fullstack"} •{" "}
                    {tutor.location || "Location not set"} •{" "}
                    {tutor.years_experience || "Experience not set"}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-700 border-t border-gray-100 pt-3">
                <p>
                  <span className="font-semibold">Phone:</span>{" "}
                  {tutor.phone || "—"}
                </p>
                <p>
                  <span className="font-semibold">Department:</span>{" "}
                  {tutor.department || "—"}
                </p>
                <p>
                  <span className="font-semibold">Expertise:</span>{" "}
                  {tutor.expertise || "—"}
                </p>
                <p>
                  <span className="font-semibold">Joined:</span> {joined} |{" "}
                  <span className="font-semibold">Last login:</span> {lastLogin}
                </p>
                {tutor.bio && (
                  <p>
                    <span className="font-semibold">Bio:</span> {tutor.bio}
                  </p>
                )}
                {tutor.highlights && tutor.highlights.length > 0 && (
                  <div>
                    <span className="font-semibold">Career Highlights:</span>
                    <ul className="list-disc pl-5 mt-1 space-y-0.5">
                      {tutor.highlights.map((h, idx) => (
                        <li key={idx}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {tutor.modules_taught && tutor.modules_taught.length > 0 && (
                  <div>
                    <span className="font-semibold">Supervised Modules:</span>
                    <ul className="list-disc pl-5 mt-1 space-y-0.5">
                      {tutor.modules_taught.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {tutor.status_reason && (
                  <p>
                    <span className="font-semibold">Admin note:</span>{" "}
                    {tutor.status_reason}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  disabled={savingFaculty}
                  onClick={() => handleToggleHomepage(!approved)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                    approved
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-[#512d7c] text-white"
                  }`}
                >
                  {approved
                    ? "Remove from Homepage"
                    : "Approve & Publish to Homepage"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold text-[#512d7c] hover:underline"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}