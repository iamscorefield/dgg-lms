"use client";

import { useState } from "react";
import { Search, Users, Calendar, BookOpen } from "lucide-react";

export type AssignedStudentItem = {
  id: number | string;
  studentName: string;
  studentEmail: string | null;
  courseTitle: string;
  notes: string | null;
  assignedAt: string | null;
};

export default function TutorOverviewClient({
  assignments,
}: {
  assignments: AssignedStudentItem[];
}) {
  const [search, setSearch] = useState("");

  const filtered = assignments.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.studentName.toLowerCase().includes(q) ||
      item.courseTitle.toLowerCase().includes(q) ||
      (item.notes || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#512d7c] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#f2b42c]" />
            <span>Your Assigned Students</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Search your assigned learners by name or track and jump straight into
            1-to-1 sessions.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            aria-label="Search assigned students"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned students..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 text-sm text-gray-700">
          {assignments.length === 0
            ? "No students assigned yet — check back soon or coordinate with your admin."
            : "No assigned students match your search."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((assignment) => {
            const initials = assignment.studentName
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            return (
              <div
                key={assignment.id}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#512d7c] text-[#f2b42c] text-xs font-black flex items-center justify-center shrink-0">
                      {initials || "S"}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-gray-900 truncate">
                        {assignment.studentName}
                      </h3>
                      <p className="text-xs font-semibold text-[#512d7c] truncate">
                        {assignment.courseTitle}
                      </p>
                    </div>
                  </div>

                  {assignment.notes && (
                    <p className="text-xs text-gray-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {assignment.notes}
                    </p>
                  )}

                  {assignment.assignedAt && (
                    <p className="text-[11px] text-gray-400">
                      Assigned{" "}
                      {new Date(assignment.assignedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })}
                    </p>
                  )}
                </div>

                <div className="flex gap-2.5 pt-2 border-t border-slate-100">
                  <a
                    href="/dashboard/tutor/students"
                    className="flex-1 text-center py-2 px-3 bg-purple-50 hover:bg-purple-100 text-[#512d7c] text-xs font-bold rounded-xl transition"
                  >
                    View Learner
                  </a>
                  <a
                    href="/dashboard/tutor/one-to-one"
                    className="flex-1 text-center py-2 px-3 bg-[#f2b42c] hover:bg-[#e0a51a] text-black text-xs font-bold rounded-xl transition"
                  >
                    1-to-1 Session
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Prep & Session Workflow Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#512d7c] font-bold text-base">
            <BookOpen className="w-4 h-4 text-[#f2b42c]" />
            <span>Peer Assessment &amp; Prep Prompts</span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600">
            Set pre-session preparation questions and peer review criteria so
            your assigned students come ready to collaborate.
          </p>
          <div className="pt-1">
            <a
              href="/dashboard/tutor/peer-sessions"
              className="inline-block px-5 py-2.5 bg-[#512d7c] hover:bg-[#3f2361] text-white text-xs font-bold rounded-xl transition"
            >
              Manage Peer Sessions
            </a>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#512d7c] font-bold text-base">
            <Calendar className="w-4 h-4 text-[#f2b42c]" />
            <span>1-to-1 &amp; Group Schedule</span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600">
            Coordinate 1-to-1 mentorship check-ins and follow up with your
            students in the peer group forum.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href="/dashboard/tutor/one-to-one"
              className="inline-block px-5 py-2.5 bg-[#f2b42c] hover:bg-[#e0a51a] text-black text-xs font-bold rounded-xl transition"
            >
              Open 1-to-1 Sessions
            </a>
            <a
              href="/dashboard/tutor/community"
              className="inline-block px-5 py-2.5 bg-purple-50 hover:bg-purple-100 text-[#512d7c] text-xs font-bold rounded-xl transition"
            >
              Open Peer Forum
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}