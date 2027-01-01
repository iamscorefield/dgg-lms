"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import {
  TutorRowClient,
  TutorRowClientProps,
  TutorStatusValue,
} from "@/components/admin/TutorRowClient";
import TutorApplications from "@/components/admin/TutorApplications";
import { Search, UserCheck, Clock, ShieldOff } from "lucide-react";

type TutorRow = TutorRowClientProps["tutor"];

export default function AdminTutorsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [tutors, setTutors] = useState<TutorRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  async function loadTutors() {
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

    const { data: tutorsData, error: tutorsError } = await supabase
      .from("profiles")
      .select(
        `
        id,
        full_name,
        email,
        avatar_url,
        phone,
        whatsapp_number,
        department,
        role_title,
        track_slug,
        location,
        years_experience,
        faculty_badge_id,
        is_approved_faculty,
        highlights,
        modules_taught,
        bio,
        expertise,
        created_at,
        status,
                status_reason,
        last_login_at,
        role
      `
      )
      .in("role", ["tutor", "pending_tutor"])
      .order("created_at", { ascending: false });

    if (tutorsError) {
      console.error("Error loading tutors:", tutorsError);
    }

    
    // Booked assessment calls (and the number left with them).
    const { data: bookings } = await supabase
      .from("assessment_bookings")
      .select("user_id, slot_start, phone");
    const byUser = new Map((bookings || []).map((b) => [b.user_id, b]));
    const withCalls = ((tutorsData || []) as (TutorRow & { whatsapp_number?: string | null })[]).map((t) => {
      const r = { ...t, phone: t.phone || t.whatsapp_number || null };
      const b = byUser.get(r.id);
      return b ? { ...r, phone: r.phone || b.phone, assessment_slot: b.slot_start } : r;
    });

        setTutors(withCalls);
    // ?q=... (e.g. from the Onboarding tracker) pre-fills the search box.
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearch(q);
    setLoading(false);
  }

  useLoadOnMount(loadTutors);

  const visibleTutors = tutors.filter((t) => {
    const st = t.status || "active";
    if (statusFilter !== "all" && st !== statusFilter) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (t.full_name || "").toLowerCase().includes(q) ||
      (t.email || "").toLowerCase().includes(q) ||
      (t.expertise || "").toLowerCase().includes(q)
    );
  });

  const activeTutors = tutors.filter(
    (t) => (t.status || "active") === "active"
  ).length;
  const reviewTutors = tutors.filter(
    (t) => (t.status as TutorStatusValue | null) === "under_review"
  ).length;
  const disabledTutors = tutors.filter(
    (t) => (t.status as TutorStatusValue | null) === "disabled"
  ).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
              Manage Tutors
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Identify tutors by name or email, manage homepage &amp; badge
              approval, and switch account status between Active, Under Review,
              and Disabled.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search tutors"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, skill..."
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
            </select>
          </div>
        </div>

                <TutorApplications onChanged={loadTutors} />

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Active Tutors</p>
              <p className="text-xl font-black text-emerald-700">
                {activeTutors}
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
                {reviewTutors}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
              <ShieldOff className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Disabled</p>
              <p className="text-xl font-black text-red-700">
                {disabledTutors}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-gray-600">
            Loading tutors...
          </div>
        ) : visibleTutors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-sm text-gray-700">
              No matching tutors found.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
            <table className="min-w-[980px] w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-[#512d7c] text-[10px] font-black uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Tutor &amp; Email</th>
                  <th className="px-4 py-3.5">Expertise</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Homepage / Badge</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Last Login</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTutors.map((t) => (
                  <TutorRowClient
                    key={t.id}
                    tutor={t}
                    onUpdated={loadTutors}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}