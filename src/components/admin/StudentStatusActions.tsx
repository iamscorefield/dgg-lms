"use client";

import { useState } from "react";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import type { StudentStatusValue } from "./StudentRowClient";

type Props = {
  studentId: string;
  status: StudentStatusValue | null;
  onStatusChanged?: (nextStatus: StudentStatusValue) => void;
};

export function StudentStatusActions({
  studentId,
  status,
  onStatusChanged,
}: Props) {
  const currentStatus: StudentStatusValue = status || "active";
  const [confirmDisableOpen, setConfirmDisableOpen] = useState(false);
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleConfirmDisable = () => {
    const form = document.getElementById(
      `disable-form-${studentId}`
    ) as HTMLFormElement | null;
    if (form) form.submit();
  };

  const handleConfirmApprove = async () => {
    setIsUpdating(true);
    try {
      const supabase = createBrowser();
      const { error } = await supabase
        .from("profiles")
        .update({ status: "active", status_reason: null })
        .eq("id", studentId);

      if (error) throw error;

      toast.success("Student approved and set to ACTIVE.");
      setConfirmApproveOpen(false);
      onStatusChanged?.("active");
    } catch (err: any) {
      console.error("Failed to approve student:", err);
      toast.error("Could not approve student. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <form
        id={`disable-form-${studentId}`}
        action={`/dashboard/admin/students/${studentId}/status`}
        method="post"
        className="inline-flex items-center gap-2"
      >
        <input
          type="hidden"
          name="returnTo"
          value="/dashboard/admin/students"
        />

        {currentStatus === "under_review" && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => setConfirmApproveOpen(true)}
            className="px-2.5 py-1 rounded-lg bg-[#512d7c] hover:bg-[#3f2160] text-white text-[10px] font-black uppercase tracking-wider border-0 cursor-pointer transition-colors disabled:opacity-60"
          >
            Approve
          </button>
        )}

        {currentStatus === "disabled" && (
          <button
            type="submit"
            name="status"
            value="active"
            className="text-xs font-black uppercase tracking-wider text-green-700 hover:underline border-0 bg-transparent cursor-pointer"
          >
            Enable
          </button>
        )}

        {currentStatus === "active" && (
          <>
            <button
              type="button"
              className="text-xs font-black uppercase tracking-wider text-red-600 hover:text-red-700 border-0 bg-transparent cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                setConfirmDisableOpen(true);
              }}
            >
              Disable
            </button>
            <input type="hidden" name="status" value="disabled" />
          </>
        )}
      </form>

      {/* Approve Confirm Modal */}
      {confirmApproveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-left border border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmApproveOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-lg border-0 bg-transparent cursor-pointer"
            >
              ×
            </button>
            <h2 className="text-sm font-black text-gray-900 mb-2 uppercase tracking-wide">
              Approve student account?
            </h2>
            <p className="text-xs text-gray-500 mb-5 leading-relaxed">
              This student&apos;s status will be changed to active and they will
              gain access to their DGG Academy dashboard.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setConfirmApproveOpen(false)}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-gray-700 border border-gray-200 hover:bg-gray-50 bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleConfirmApprove}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-white bg-[#512d7c] hover:bg-[#3f2160] border-0 cursor-pointer disabled:opacity-60"
              >
                {isUpdating ? "Approving..." : "Yes, approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Confirm Modal */}
      {confirmDisableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-left border border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmDisableOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-lg border-0 bg-transparent cursor-pointer"
            >
              ×
            </button>
            <h2 className="text-sm font-black text-gray-900 mb-2 uppercase tracking-wide">
              Disable student account?
            </h2>
            <p className="text-xs text-gray-500 mb-5 leading-relaxed">
              This student will lose access to their dashboard and courses until
              you enable them again from the admin panel.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDisableOpen(false)}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-gray-700 border border-gray-200 hover:bg-gray-50 bg-white cursor-pointer"
              >
                No, cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDisable}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 border-0 cursor-pointer"
              >
                Yes, disable
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}