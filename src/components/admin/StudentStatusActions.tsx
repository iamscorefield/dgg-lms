"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";

type Props = {
  studentId: string;
  status: "active" | "disabled" | "under_review" | null;
  membershipStatus: "free" | "premium" | null;
  onMembershipUpdated?: (updatedTier: "free" | "premium") => void;
  onlyRenderMembershipToggle?: boolean;
};

export function StudentStatusActions({
  studentId,
  status,
  membershipStatus,
  onMembershipUpdated,
  onlyRenderMembershipToggle = false,
}: Props) {
  const router = useRouter();
  const currentStatus = status || "active";
  const [currentMembership, setCurrentMembership] = useState(
    membershipStatus || "free"
  );
  const [confirmDisableOpen, setConfirmDisableOpen] = useState(false);
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Synchronize internal state with parent variables to maintain display properties
  useEffect(() => {
    setCurrentMembership(membershipStatus || "free");
  }, [membershipStatus]);

  const handleDisableClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setConfirmDisableOpen(true);
  };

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
      router.refresh();
    } catch (err: any) {
      console.error("Failed to approve student:", err);
      toast.error("Could not approve student. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDropdownSelectChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedValue = e.target.value as "free" | "premium";
    setIsUpdating(true);

    // Optimistically push state updates to the browser layout to block jumping errors
    setCurrentMembership(selectedValue);
    if (onMembershipUpdated) onMembershipUpdated(selectedValue);

    try {
      const supabase = createBrowser();

      const { error } = await supabase
        .from("profiles")
        .update({ membership_status: selectedValue })
        .eq("id", studentId);

      if (error) throw error;
      toast.success(
        `Student access successfully configured to ${selectedValue.toUpperCase()} tier.`
      );
    } catch (err: any) {
      console.error("Database connection failure framework metrics:", err);
      toast.error("Could not overwrite database values. Reverting status row.");

      // Revert states locally if remote update execution fails
      const fallbackValue =
        currentMembership === "premium" ? "premium" : "free";
      setCurrentMembership(fallbackValue);
      if (onMembershipUpdated) onMembershipUpdated(fallbackValue);
    } finally {
      setIsUpdating(false);
    }
  };

  if (onlyRenderMembershipToggle) {
    return (
      <div className="inline-block relative text-left">
        <select
          name="membership_status"
          value={currentMembership}
          disabled={isUpdating}
          onChange={handleDropdownSelectChange}
          className={`px-3 py-1.5 font-black uppercase text-[10px] tracking-widest rounded-lg border focus:outline-none cursor-pointer transition-all appearance-none pr-7 ${
            isUpdating ? "opacity-60 cursor-not-allowed" : ""
          } ${
            currentMembership === "premium"
              ? "bg-purple-100 text-[#512d7c] border-purple-300 font-extrabold shadow-inner"
              : "bg-slate-100 text-slate-600 border-slate-300 font-extrabold"
          }`}
        >
          <option value="free">🆓 Free Tier</option>
          <option value="premium">💎 Premium</option>
        </select>

        <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-slate-500">
          <svg
            className="w-2.5 h-2.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    );
  }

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
        <input
          type="hidden"
          name="membership_status"
          value={currentMembership}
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
              onClick={handleDisableClick}
            >
              Disable
            </button>
            <input type="hidden" name="status" value="disabled" />
          </>
        )}
      </form>

      {/* Approve Confirm Modal */}
      {confirmApproveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-left border border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmApproveOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-lg border-0 bg-transparent cursor-pointer focus:outline-none"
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
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-gray-700 border border-gray-200 hover:bg-gray-50 bg-white cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleConfirmApprove}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-white bg-[#512d7c] hover:bg-[#3f2160] border-0 cursor-pointer transition-colors disabled:opacity-60"
              >
                {isUpdating ? "Approving..." : "Yes, approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Confirm Modal */}
      {confirmDisableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-left border border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmDisableOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-lg border-0 bg-transparent cursor-pointer focus:outline-none"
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
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-gray-700 border border-gray-200 hover:bg-gray-50 bg-white cursor-pointer transition-colors"
              >
                No, cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDisable}
                className="px-3 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 border-0 cursor-pointer transition-colors"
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