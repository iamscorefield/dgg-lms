"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createBrowser } from "@/lib/supabase-client";
import { TutorStatusActions } from "./TutorStatusActions";
import TutorReportModal from "./TutorReportModal";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errors";

const noopSubscribe = () => () => {};

export type TutorStatusValue = "active" | "disabled" | "under_review";

export type TutorRowClientProps = {
  tutor: {
    id: string;
    full_name: string | null;
    email?: string | null;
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
    status: TutorStatusValue | null;
    status_reason: string | null;
    last_login_at: string | null;
  };
  onUpdated?: () => void;
};

export function TutorRowClient({ tutor, onUpdated }: TutorRowClientProps) {
  const supabase = createBrowser();
  // True in the browser, false while server rendering (portals need document).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [status, setStatus] = useState<TutorStatusValue>(
    tutor.status || "active"
  );
  const [approved, setApproved] = useState<boolean>(
    Boolean(tutor.is_approved_faculty)
  );
  const [badgeId, setBadgeId] = useState<string>(tutor.faculty_badge_id ?? "");
  const [savingFaculty, setSavingFaculty] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);


  const joined = tutor.created_at
    ? new Date(tutor.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })
    : "—";
  const lastLogin = tutor.last_login_at
    ? new Date(tutor.last_login_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })
    : "—";

  const statusBadgeClass =
    status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "under_review"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-red-50 text-red-700 border-red-200";

  async function handleStatusSwitch(nextStatus: TutorStatusValue) {
    setSavingStatus(true);
    try {
      const payload: {
        status: TutorStatusValue;
        terms_accepted_at?: string | null;
      } = { status: nextStatus };

      if (nextStatus === "under_review") {
        payload.terms_accepted_at = null;
      }

      const { error } = await supabase
        .from("profiles")
        .update(payload)
        .eq("id", tutor.id);

      if (error) throw error;

      setStatus(nextStatus);
      toast.success(
        `Tutor status switched to ${nextStatus.replace("_", " ")}.`
      );
      onUpdated?.();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not update tutor status."));
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleToggleHomepage(nextValue: boolean) {
    setSavingFaculty(true);
    try {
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

      if (error) throw error;

      setApproved(nextValue);
      if (computedBadge) setBadgeId(computedBadge);
      toast.success(
        nextValue ? "Approved & shown on homepage." : "Removed from homepage."
      );
      onUpdated?.();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not update homepage status."));
    } finally {
      setSavingFaculty(false);
    }
  }

  async function handleSaveBadgeId() {
    setSavingFaculty(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ faculty_badge_id: badgeId.trim() || null })
        .eq("id", tutor.id);

      if (error) throw error;
      toast.success("Faculty badge ID saved.");
      onUpdated?.();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not save badge ID."));
    } finally {
      setSavingFaculty(false);
    }
  }

  const modal = open ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white rounded-2xl shadow-lg max-w-lg w-full max-h-[88vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-xl cursor-pointer"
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
              <div className="h-12 w-12 rounded-full bg-[#f2b42c] flex items-center justify-center text-sm font-black text-black">
                {tutor.full_name
                  ? tutor.full_name.charAt(0).toUpperCase()
                  : "T"}
              </div>
            )}
            <div>
              <h2 className="font-bold text-base text-[#512d7c]">
                {tutor.full_name || "Unnamed tutor"}
              </h2>
              <p className="text-xs font-mono text-slate-600">
                {tutor.email || "No email on profile"}
              </p>
              {tutor.role_title && (
                <p className="text-xs font-semibold text-gray-800">
                  {tutor.role_title}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2 text-xs text-gray-700 border-t border-gray-100 pt-3">
            <p>
              <span className="font-semibold">Status:</span>{" "}
              {status.replace("_", " ")}
            </p>
            <p>
              <span className="font-semibold">Phone:</span>{" "}
              {tutor.phone || "—"}
            </p>
            <p>
              <span className="font-semibold">Department:</span>{" "}
              {tutor.department || tutor.track_slug || "—"}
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
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={savingFaculty}
              onClick={() => handleToggleHomepage(!approved)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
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
              className="text-xs font-semibold text-[#512d7c] hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <tr className="border-t last:border-b-0 hover:bg-purple-50/20 transition-colors">
        <td className="px-4 py-3 whitespace-nowrap">
          <div className="flex items-center gap-2.5">
            {tutor.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tutor.avatar_url}
                alt={tutor.full_name || "Tutor avatar"}
                className="h-9 w-9 rounded-full object-cover shrink-0 border border-slate-200"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#f2b42c] flex items-center justify-center text-xs font-black text-black shrink-0">
                {tutor.full_name
                  ? tutor.full_name.charAt(0).toUpperCase()
                  : "T"}
              </div>
            )}
            <div className="flex flex-col min-w-[160px] max-w-[240px]">
              <span className="font-bold text-[#512d7c] truncate">
                {tutor.full_name || "Unnamed tutor"}
              </span>
              <span className="text-[11px] font-mono text-slate-600 truncate">
                {tutor.email || "No email on profile"}
              </span>
              {tutor.role_title && (
                <span className="text-[11px] font-medium text-slate-500 truncate">
                  {tutor.role_title}
                </span>
              )}
            </div>
          </div>
        </td>

        <td className="px-4 py-3 text-xs text-slate-700 max-w-[180px]">
          {tutor.expertise || "Not set"}
        </td>

        <td className="px-4 py-3 whitespace-nowrap text-xs">
          <div className="font-semibold text-slate-800">
            {tutor.department || tutor.track_slug || "—"}
          </div>
          {tutor.location && (
            <div className="text-[11px] text-slate-500">{tutor.location}</div>
          )}
        </td>

        <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-700">
          {tutor.phone || "—"}
        </td>

        <td className="px-4 py-3 whitespace-nowrap">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              disabled={savingFaculty}
              onClick={() => handleToggleHomepage(!approved)}
              className={`w-fit rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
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
                className="w-24 rounded border border-gray-200 px-1.5 py-0.5 text-[11px] font-mono text-black"
              />
              <button
                type="button"
                disabled={savingFaculty}
                onClick={handleSaveBadgeId}
                className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700 hover:bg-gray-200 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </td>

        <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-600">
          {joined}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-500">
          {lastLogin}
        </td>

        <td className="px-4 py-3 whitespace-nowrap">
          <div className="flex flex-col gap-1">
            <span
              className={`w-fit inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${statusBadgeClass}`}
            >
              {status.replace("_", " ")}
            </span>
            <select
              aria-label={`Switch status for ${tutor.full_name || "tutor"}`}
              disabled={savingStatus}
              value={status}
              onChange={(e) =>
                handleStatusSwitch(e.target.value as TutorStatusValue)
              }
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512d7c] cursor-pointer"
            >
              <option value="active">Active</option>
              <option value="under_review">Under Review</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </td>

        <td className="px-4 py-3 whitespace-nowrap text-right text-xs">
          <button
            type="button"
            className="font-bold text-[#512d7c] hover:underline mr-3 cursor-pointer"
            onClick={() => setOpen(true)}
          >
            View
          </button>
          <button
            type="button"
            className="font-bold text-[#512d7c] hover:underline mr-3 cursor-pointer"
            onClick={() => setReporting(true)}
          >
            Report
          </button>
          <TutorStatusActions
            tutorId={tutor.id}
            status={status}
            onStatusChanged={(next) => setStatus(next)}
          />
        </td>
      </tr>

      {mounted && modal ? createPortal(modal, document.body) : null}
      {mounted && reporting
        ? createPortal(
            <TutorReportModal tutorId={tutor.id} tutorName={tutor.full_name || "Tutor"} onClose={() => setReporting(false)} />,
            document.body
          )
        : null}
    </>
  );
}