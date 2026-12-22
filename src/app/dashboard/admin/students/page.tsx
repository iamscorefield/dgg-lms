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

type StudentRow = StudentRowClientProps["student"];

export default function AdminStudentsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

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

    setStudents(filteredRoles);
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

      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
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
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <select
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
                    <th className="px-4 sm:px-6 py-4">Student &amp; Email</th>
                    <th className="px-4 py-4">Joined</th>
                    <th className="px-4 py-4">Last Login</th>
                    <th className="px-4 py-4">Packages / Progress</th>
                    <th className="px-4 py-4 text-center">Consent</th>
                    <th className="px-4 py-4">Status Switcher</th>
                    <th className="px-4 sm:px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {visibleStudents.map((s) => (
                    <StudentRowClient
                      key={s.id}
                      student={s}
                      onUpdated={loadStudents}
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