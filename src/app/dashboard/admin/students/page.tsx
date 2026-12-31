"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import {
  StudentRowClient,
  StudentRowClientProps,
  StudentStatusValue,
} from "@/components/admin/StudentRowClient";
import { Search, Users, CheckCircle2, Clock, FileSignature } from "lucide-react";
import toast from "react-hot-toast";

type StudentRow = StudentRowClientProps["student"];

export default function AdminStudentsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkDeleting, setBulkDeleting] = useState(false);

  async function loadStudents() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .maybeSingle();

    if (currentProfile?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    const { data: allProfiles, error: studentsError } = await supabase
      .from("profiles")
      .select(
        `
        id,
        full_name,
                email,
        avatar_url,
                phone,
        whatsapp_number,
        bio,
        created_at,
        status,
        status_reason,
        terms_accepted_at,
        last_login_at,
        paid_enrollment_count,
        role
      `
      )
      .order("created_at", { ascending: false });

    if (studentsError) {
      console.error("Error loading students:", studentsError);
    }

    const filteredRoles = ((allProfiles || []) as StudentRow[]).filter(
      (profile) => profile.role !== "admin" && profile.role !== "tutor"
    );

    
    // Booked assessment calls (and the number left with them).
    const { data: bookings } = await supabase
      .from("assessment_bookings")
      .select("user_id, slot_start, phone");
    const byUser = new Map((bookings || []).map((b) => [b.user_id, b]));
    const withCalls = filteredRoles.map((r) => {
      const b = byUser.get(r.id);
            return b ? { ...r, phone: r.phone || b.phone, assessment_slot: b.slot_start } : r;
    }).map((r) => ({ ...r, phone: r.phone || r.whatsapp_number || null }));

    setStudents(withCalls);
    // ?q=... (e.g. from the Onboarding tracker) pre-fills the search box.
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
    setLoading(false);
  }

  useLoadOnMount(loadStudents);

  const visibleStudents = students.filter((s) => {
    const st = s.status || "active";
    if (statusFilter === "signed_waiting") {
      if (st !== "under_review" || !s.terms_accepted_at) return false;
    } else if (statusFilter === "not_signed") {
      if (s.terms_accepted_at) return false;
    } else if (statusFilter !== "all" && st !== statusFilter) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.full_name || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q)
    );
  });

  const allShownSelected =
    visibleStudents.length > 0 && visibleStudents.every((s) => selected.has(s.id));
  function toggleOne(id: string, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  function toggleAllShown(on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const s of visibleStudents) {
        if (on) next.add(s.id);
        else next.delete(s.id);
      }
      return next;
    });
  }
  async function deleteSelected() {
    const ids = [...selected];
    setBulkDeleting(true);
    try {
      let removed = 0;
      const failed: string[] = [];
      // The server takes up to 50 accounts per request.
      for (let i = 0; i < ids.length; i += 50) {
        const res = await fetch("/api/admin/students/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userIds: ids.slice(i, i + 50), confirm: bulkText.trim() }),
        });
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          removed?: number;
          failed?: { id: string; error?: string }[];
        };
        if (!res.ok && !body.failed) throw new Error(body.error || "Could not delete the accounts.");
        removed += body.removed ?? 0;
        failed.push(...(body.failed ?? []).map((f) => f.error || "failed"));
      }
      if (failed.length) toast.error(`${failed.length} could not be deleted: ${failed[0]}`);
      if (removed) toast.success(`Deleted ${removed} account${removed === 1 ? "" : "s"}.`);
      setBulkOpen(false);
      setSelected(new Set());
      await loadStudents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the accounts.");
    } finally {
      setBulkDeleting(false);
    }
  }

  const activeCount = students.filter(
    (s) => (s.status || "active") === "active"
  ).length;
  const reviewCount = students.filter(
    (s) => (s.status as StudentStatusValue | null) === "under_review"
  ).length;
  // Signed the Terms on their pending page but not approved yet: ready for a decision.
  const signedWaitingCount = students.filter(
    (s) => s.status === "under_review" && !!s.terms_accepted_at
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">
              Manage Students
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Find students by name or email, see who has signed the Terms,
              change their status (Active, Under Review, Disabled) or delete an account.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search students"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-slate-800 font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="under_review">Under Review</option>
              <option value="disabled">Disabled</option>
              <option value="signed_waiting">Signed, waiting approval</option>
              <option value="not_signed">Not signed yet</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-[#512d7c] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Students</p>
              <p className="text-xl font-black text-[#512d7c]">
                {students.length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Active Accounts</p>
              <p className="text-xl font-black text-emerald-700">
                {activeCount}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Under Review</p>
              <p className="text-xl font-black text-amber-800">
                {reviewCount}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter("signed_waiting")}
            className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3 text-left cursor-pointer hover:border-[#512d7c]/40"
          >
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <FileSignature className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Signed, waiting approval</p>
              <p className="text-xl font-black text-blue-700">
                {signedWaitingCount}
              </p>
            </div>
          </button>
        </div>

        {selected.size > 0 && (
          <div className="sticky top-[calc(var(--dash-header-h,0px)+0.5rem)] z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm font-bold text-red-800">
              {selected.size} account{selected.size === 1 ? "" : "s"} selected
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  // Hand the picked students to the Messages composer (too many for a URL).
                  sessionStorage.setItem("mail_to", JSON.stringify([...selected]));
                  router.push("/dashboard/admin/messages?to=selected");
                }}
                className="px-3 py-2 rounded-xl border-0 bg-[#512d7c] hover:bg-[#3f2361] text-white text-xs font-bold cursor-pointer"
              >
                Message selected
              </button>
              <button
                type="button"
                onClick={() => {
                  setBulkText("");
                  setBulkOpen(true);
                }}
                className="px-3 py-2 rounded-xl border-0 bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete selected
              </button>
            </div>
          </div>
        )}

        {bulkOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => !bulkDeleting && setBulkOpen(false)}
          >
            <div
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 text-left border border-red-100"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-black text-lg text-red-700">
                Delete {selected.size} account{selected.size === 1 ? "" : "s"}?
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                Each account is removed for good: login, profile, courses, progress, quiz results,
                planner, messages and files. Parents&apos; children are deleted too. This can&apos;t
                be undone.
              </p>
              <ul className="mt-3 max-h-32 overflow-y-auto text-xs text-slate-600 list-disc pl-5">
                {students
                  .filter((s) => selected.has(s.id))
                  .map((s) => (
                    <li key={s.id}>
                      {s.full_name || "Unnamed"} ({s.email || s.role})
                    </li>
                  ))}
              </ul>
              <label className="block mt-4 text-xs font-bold text-slate-600">
                Type DELETE to confirm
                <input
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  autoFocus
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </label>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={bulkDeleting}
                  onClick={() => setBulkOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkDeleting || bulkText.trim() !== "DELETE"}
                  onClick={deleteSelected}
                  className="px-4 py-2 rounded-xl border-0 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  {bulkDeleting ? "Deleting..." : "Delete for good"}
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-gray-600">
            Loading students...
          </div>
        ) : visibleStudents.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-sm text-gray-700">
              No matching students found.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-[#512d7c] font-black uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="pl-4 py-4 w-8">
                      <input
                        type="checkbox"
                        aria-label="Select all shown"
                        checked={allShownSelected}
                        onChange={(e) => toggleAllShown(e.target.checked)}
                        className="h-4 w-4 accent-[#512d7c] cursor-pointer"
                      />
                    </th>
                    <th className="px-4 sm:px-6 py-4">Student &amp; Email</th>
                    <th className="px-4 py-4">Joined</th>
                    <th className="px-4 py-4">Last Login</th>
                    <th className="px-4 py-4">Packages / Progress</th>
                    <th className="px-4 py-4 text-center">Consent</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 sm:px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {visibleStudents.map((s) => (
                    <StudentRowClient
                      key={s.id}
                      student={s}
                      onUpdated={loadStudents}
                      selected={selected.has(s.id)}
                      onSelect={(on) => toggleOne(s.id, on)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}