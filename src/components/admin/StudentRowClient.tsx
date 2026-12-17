"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createBrowser } from "@/lib/supabase-client";
import { StudentStatusActions } from "./StudentStatusActions";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/errors";

const noopSubscribe = () => () => {};

export type StudentStatusValue = "active" | "disabled" | "under_review";

export type StudentRowClientProps = {
  student: {
    id: string;
    full_name: string | null;
    email?: string | null;
    avatar_url: string | null;
    bio: string | null;
    created_at: string | null;
    status: StudentStatusValue | null;
    status_reason: string | null;
    terms_accepted_at?: string | null;
    last_login_at: string | null;
    paid_enrollment_count: number | null;
    progress_percent?: number | null;
    role?: string | null;
  };
  onUpdated?: () => void;
};

export function StudentRowClient({ student, onUpdated }: StudentRowClientProps) {
  const supabase = createBrowser();
  // True in the browser, false while server rendering (portals need document).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<StudentStatusValue>(
    student.status || "active"
  );
  const [termsAcceptedAt, setTermsAcceptedAt] = useState<string | null>(
    student.terms_accepted_at || null
  );
  const [updatingStatus, setUpdatingStatus] = useState(false);


  const joined = student.created_at
    ? new Date(student.created_at).toLocaleDateString()
    : "—";
  const lastLogin = student.last_login_at
    ? new Date(student.last_login_at).toLocaleDateString()
    : "—";
  const termsAgreedDate = termsAcceptedAt
    ? new Date(termsAcceptedAt).toLocaleString()
    : null;

  const statusBadgeStyle =
    status === "active"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : status === "under_review"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-red-50 text-red-700 border-red-200";

  const enrollmentSummary =
    (student.paid_enrollment_count || 0) === 0
      ? "No paid packages yet"
      : `${student.paid_enrollment_count} paid package${
          student.paid_enrollment_count === 1 ? "" : "s"
        }`;

  const progressPercent = student.progress_percent ?? null;

  async function handleStatusChange(nextStatus: StudentStatusValue) {
    setUpdatingStatus(true);
    try {
      const payload: {
        status: StudentStatusValue;
        terms_accepted_at?: string | null;
      } = { status: nextStatus };

      if (nextStatus === "under_review") {
        payload.terms_accepted_at = null;
      }

      const { error } = await supabase
        .from("profiles")
        .update(payload)
        .eq("id", student.id);

      if (error) throw error;

      setStatus(nextStatus);
      if (nextStatus === "under_review") {
        setTermsAcceptedAt(null);
      }
      toast.success(
        nextStatus === "under_review"
          ? "Set to Under Review — student will be prompted to review & accept terms."
          : `Student status updated to ${nextStatus.replace("_", " ")}.`
      );
      onUpdated?.();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not update student status."));
    } finally {
      setUpdatingStatus(false);
    }
  }

  const modal = open ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full relative text-left overflow-hidden border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute top-4 right-5 text-2xl text-slate-400 hover:text-slate-700 border-0 bg-transparent cursor-pointer"
        >
          ×
        </button>
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="h-12 w-12 rounded-full bg-[#f2b42c] flex items-center justify-center text-sm font-black text-black shrink-0">
              {student.full_name
                ? student.full_name.charAt(0).toUpperCase()
                : "S"}
            </div>
            <div className="min-w-0">
              <h2 className="font-black text-base text-[#512d7c] truncate">
                {student.full_name || "Unnamed student"}
              </h2>
              <p className="text-xs text-slate-600 font-mono truncate mt-0.5">
                {student.email || "No email on profile"}
              </p>
              <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                ID: {student.id}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-slate-700 border-t border-slate-100 pt-4">
            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl">
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Account Status
              </span>
              <span className="uppercase font-black text-[#512d7c]">
                {status.replace("_", " ")}
              </span>
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Terms / Consent
              </span>
              <span className="font-semibold text-slate-900">
                {termsAgreedDate ? `Agreed (${termsAgreedDate})` : "Pending"}
              </span>
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Package Access
              </span>
              <span className="font-semibold text-slate-900">
                {enrollmentSummary}
              </span>
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Joined
              </span>
              <span className="font-semibold text-slate-900">{joined}</span>
            </div>
            <div className="flex justify-between items-center px-1">
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Last Login
              </span>
              <span className="font-semibold text-slate-900">{lastLogin}</span>
            </div>
            {student.status_reason && (
              <div className="pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-500 uppercase text-[10px] block mb-1">
                  Status Reason
                </span>
                <p className="text-slate-700">{student.status_reason}</p>
              </div>
            )}
            {student.bio && (
              <div className="pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-500 uppercase text-[10px] block mb-1">
                  Bio
                </span>
                <p className="text-slate-700 italic">{student.bio}</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-5 py-2.5 bg-[#512d7c] hover:bg-[#3f2361] text-white font-bold text-xs rounded-xl border-0 cursor-pointer"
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
        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
          <div className="flex items-center gap-3">
            {student.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={student.avatar_url}
                alt={student.full_name || "Student avatar"}
                className="h-9 w-9 rounded-full object-cover shrink-0 border border-slate-200"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-[#f2b42c] flex items-center justify-center text-xs font-black text-black shrink-0">
                {student.full_name
                  ? student.full_name.charAt(0).toUpperCase()
                  : "S"}
              </div>
            )}
            <div className="flex flex-col min-w-[170px] max-w-[260px]">
              <span className="font-bold text-[#512d7c] truncate">
                {student.full_name || "Unnamed student"}
              </span>
              <span className="text-[11px] text-slate-600 font-mono truncate mt-0.5">
                {student.email || "No email on profile"}
              </span>
            </div>
          </div>
        </td>

        <td className="px-4 py-4 whitespace-nowrap font-mono text-xs text-slate-700">
          {joined}
        </td>
        <td className="px-4 py-4 whitespace-nowrap font-mono text-xs text-slate-500">
          {lastLogin}
        </td>

        <td className="px-4 py-4 whitespace-nowrap">
          <div className="flex flex-col gap-1 min-w-[140px]">
            <span className="text-xs text-slate-800 font-semibold">
              {enrollmentSummary}
            </span>
            {progressPercent !== null && (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-16 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[#512d7c]"
                    style={{
                      width: `${Math.max(0, Math.min(100, progressPercent))}%`,
                    }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-500">
                  {Math.round(Math.max(0, Math.min(100, progressPercent)))}%
                </span>
              </div>
            )}
          </div>
        </td>

        <td className="px-4 py-4 whitespace-nowrap text-center">
          {termsAgreedDate ? (
            <span
              title={`Agreed on ${termsAgreedDate}`}
              className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-emerald-700"
            >
              Agreed ✓
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-800">
              Needs Consent
            </span>
          )}
        </td>

        <td className="px-4 py-4 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${statusBadgeStyle}`}
            >
              {status.replace("_", " ")}
            </span>
            <select
              aria-label={`Change status for ${student.full_name || "student"}`}
              disabled={updatingStatus}
              value={status}
              onChange={(e) =>
                handleStatusChange(e.target.value as StudentStatusValue)
              }
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#512d7c] cursor-pointer"
            >
              <option value="active">Active</option>
              <option value="under_review">Under Review</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
        </td>

        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right text-xs font-bold">
          <div className="inline-flex items-center gap-3">
            <button
              type="button"
              className="text-xs font-black uppercase tracking-wider text-[#512d7c] hover:underline border-0 bg-transparent cursor-pointer"
              onClick={() => setOpen(true)}
            >
              View
            </button>

            <StudentStatusActions
              studentId={student.id}
              status={status}
              onStatusChanged={(next) => setStatus(next)}
            />
          </div>
        </td>
      </tr>

      {mounted && modal ? createPortal(modal, document.body) : null}
    </>
  );
}