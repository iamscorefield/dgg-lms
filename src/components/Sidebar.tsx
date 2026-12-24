/* eslint-disable @next/next/no-img-element -- plain <img> on purpose: tiny .ico badge; next/image cannot optimize .ico. */
"use client";
import Link from "next/link";

import { useEffect, useState } from "react";
import { createBrowser } from "@/lib/supabase-client";

type Role = "student" | "tutor" | "admin" | "teen" | "parent";

export default function Sidebar({ role: roleProp }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const supabase = createBrowser();
  // Shared student pages (course player, certificates) pass role="student";
  // Teen Programme learners get their own, smaller menu.
    // The shared Messages page also serves parents.
  const [detected, setDetected] = useState<Role | null>(null);
  const role: Role = detected ?? roleProp;
  // Unread admin mail: replies waiting for admins, new messages for students.
  const [unreadMail, setUnreadMail] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      if (roleProp === "admin") {
        const { count } = await supabase
          .from("mail_threads")
          .select("id", { count: "exact", head: true })
          .eq("admin_unread", true);
        if (!cancelled) setUnreadMail(count ?? 0);
        return;
      }
      const { data } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
      if (!cancelled && (data?.role === "teen" || data?.role === "parent" || data?.role === "tutor")) setDetected(data.role);
      const { count } = await supabase
        .from("mail_threads")
        .select("id", { count: "exact", head: true })
        .eq("student_id", auth.user.id)
        .eq("student_unread", true);
      if (!cancelled) setUnreadMail(count ?? 0);
    })();
    return () => {
      cancelled = true;
    };
  }, [roleProp, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    // Full page load so nothing signed-in stays in memory.
    window.location.replace("/login");
  };

  return (
    <>
      {/* Mobile Hamburger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg border-0 cursor-pointer"
      >
        Menu
      </button>

      {/* Fixed Logout button at top-right of dashboard */}
      <button
        type="button"
        onClick={handleLogout}
        className="fixed top-4 right-4 z-40 px-4 py-2 bg-[#f2b42c] text-black text-sm font-bold rounded-full shadow-md hover:bg-[#d9a123] transition cursor-pointer border-0"
      >
        Logout
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 z-30 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Make inner content scrollable */}
        <div className="h-full flex flex-col">
          {/* Logo (fixed at top of sidebar) */}
          <div className="p-6 flex items-center gap-3 shrink-0 text-left">
            <img
                            src="/images/logo-crest.png"
              alt="DGG Academy"
              className="h-12 w-12 object-contain"
              onError={(e) => {
                e.currentTarget.src =
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23512d7c'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";
              }}
            />
            <span className="text-xl font-bold text-[#512d7c]">
              DGG Academy
            </span>
          </div>

          {/* Scrollable nav area */}
          <div className="flex-1 overflow-y-auto px-6 pb-6 text-left">
            <nav className="space-y-3 text-sm font-medium">
              {role === "student" && (
                <>
                  <a
                    href="/dashboard/student"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    My Dashboard
                  </a>
                  <a
                    href="/dashboard/student/messages"
                    className="flex items-center justify-between py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    <span>Messages</span>
                    {unreadMail > 0 && (
                      <span className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#f2b42c] text-[#512d7c] text-[10px] font-black flex items-center justify-center">
                        {unreadMail}
                      </span>
                    )}
                  </a>
                  <a
                    href="/dashboard/prep/intro"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Welcome Prep Intro
                  </a>
                  <Link
                    href="/dashboard/precourse"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Start Prep Journey
                  </Link>

                  {/* 📈 NEW BUSINESS TIER NAV LINKS */}
                  <a
                    href="/dashboard/business/intro"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Business Startup Intro
                  </a>
                  <a
                    href="/dashboard/business"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Business Startup Journey
                  </a>

                  <a
                    href="/dashboard/student/courses"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    My Enrolled Courses
                  </a>
                  <Link
                    href="/dashboard/courses"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Browse Advance Courses
                  </Link>
                  <a
                    href="/dashboard/student/in-progress"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between"
                  >
                    <span>My In-Progress Tracker</span>
                    <span className="text-[9px] font-mono bg-purple-100 text-[#512d7c] px-1.5 py-0.5 rounded font-bold">
                      LIVE
                    </span>
                  </a>

                  {/* 🌟 LEARNING SCHEDULE MATRIX */}
                  <a
                    href="/dashboard/student/schedule"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between border border-dashed border-purple-200/60 bg-purple-50/30"
                  >
                    <span>Study Planner</span>
                    <span className="text-[9px] font-mono bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                      NEW
                    </span>
                  </a>

                  {/* 🎁 NEW FREE RESOURCES LIBRARY LINK */}
                  <a
                    href="/dashboard/free-resources"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between"
                  >
                    <span>Free Resources</span>
                    <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                      FREE
                    </span>
                  </a>

                  <Link
                    href="/dashboard/student/resources"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Tutor Resources
                  </Link>
                  <a
                    href="/dashboard/student/peer-sessions"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between"
                  >
                    <span>Peer Prep Sessions</span>
                    <span className="text-[9px] font-mono bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                      NEW
                    </span>
                  </a>
                  <a
                    href="/dashboard/student/community"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Peers &amp; Community
                  </a>
                  <a
                    href="/dashboard/student/progress"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Progress
                  </a>
                  <a
                    href="/dashboard/certificates"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Certificates &amp; Badges
                  </a>
                  <a
                    href="/dashboard/faq"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    FAQs
                  </a>
                  <a
                    href="/dashboard/student/profile"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Profile
                  </a>
                </>
              )}

              {role === "tutor" && (
                <>
                  <a
                    href="/dashboard/tutor"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Tutor Dashboard
                  </a>
                  <a
                    href="/dashboard/tutor/classes"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    My Classes
                  </a>
                  <a
                    href="/dashboard/tutor/students"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Assigned Students
                  </a>
                  <a
                    href="/dashboard/tutor/one-to-one"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    1‑to‑1 Sessions
                  </a>
                  <a
                    href="/dashboard/tutor/peer-sessions"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between"
                  >
                    <span>Peer Prep Sessions</span>
                    <span className="text-[9px] font-mono bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                      NEW
                    </span>
                  </a>
                  <Link
                    href="/dashboard/tutor/group-study"
                    className="py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition flex items-center justify-between"
                  >
                    <span>Group Study Approvals</span>
                    <span className="text-[9px] font-mono bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                      NEW
                    </span>
                  </Link>
                  <a
                    href="/dashboard/tutor/community"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Peer Group Forum
                  </a>
                  <a
                    href="/dashboard/tutor/teens"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Teen Programme
                  </a>
                  <Link
                    href="/dashboard/tutor/resources"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Teaching Resources
                  </Link>
                  <a
                    href="/dashboard/student/messages"
                    className="flex items-center justify-between py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    <span>Messages</span>
                    {unreadMail > 0 && (
                      <span className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#f2b42c] text-[#512d7c] text-[10px] font-black flex items-center justify-center">
                        {unreadMail}
                      </span>
                    )}
                  </a>
                  <a
                    href="/dashboard/tutor/profile"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Profile
                  </a>
                </>
              )}

              {role === "parent" && (
                <>
                  {[
                    ["/family/children", "My Children"],
                    ["/family/children?add=1", "Add a child"],
                    ["/family/children?view=payments", "Payments & fees"],
                    ["/family/children?view=settings", "My settings"],
                    ["/dashboard/student/messages", "Messages"],
                    ["/safeguarding", "Safeguarding policy"],
                  ].map(([href, label]) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                    >
                      {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={async () => {
                      // Lock the parent PIN again, then back to "Who's learning?"
                      await fetch("/api/family/lock", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
                      window.location.replace("/family");
                    }}
                    className="block w-full text-left py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition bg-transparent border-0 cursor-pointer"
                  >
                    Switch profile
                  </button>
                </>
              )}

              {role === "teen" && (
                <>
                  <a
                    href="/dashboard/teen"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                                        My Learning
                  </a>
                  <a
                    href="/dashboard/teen/certificates"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    My Certificates
                  </a>
                  <a
                    href="/dashboard/student/messages"
                    className="flex items-center justify-between py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    <span>Messages</span>
                    {unreadMail > 0 && (
                      <span className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#f2b42c] text-[#512d7c] text-[10px] font-black flex items-center justify-center">
                        {unreadMail}
                      </span>
                    )}
                  </a>
                  <a
                    href="/dashboard/teen#report"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Report a concern
                  </a>
                  <a
                    href="/family"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Switch profile
                  </a>
                </>
              )}

              {role === "admin" && (
                <>
                  <a
                    href="/dashboard/admin"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Admin Overview
                  </a>
                  <a
                    href="/dashboard/admin/courses"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Manage Courses
                  </a>
                  <a
                    href="/dashboard/admin/students"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Manage Students
                  </a>
                  <a
                    href="/dashboard/admin/progress"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Learning Progress
                  </a>
                  <a
                    href="/dashboard/admin/messages"
                    className="flex items-center justify-between py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    <span>Messages</span>
                    {unreadMail > 0 && (
                      <span className="ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#f2b42c] text-[#512d7c] text-[10px] font-black flex items-center justify-center">
                        {unreadMail}
                      </span>
                    )}
                  </a>
                                    <a
                    href="/dashboard/admin/enquiries"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Enquiries
                  </a>
                  <a
                    href="/dashboard/admin/tutors"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Manage Tutors
                  </a>
                  <a
                    href="/dashboard/admin/assignments"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Assign Tutors &amp; 1‑to‑1
                  </a>
                  <a
                    href="/dashboard/admin/community"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Community Forum Topics
                  </a>
                  <a
                    href="/dashboard/admin/payments"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Payments &amp; Enrollments
                  </a>
                  <a
                    href="/dashboard/admin/onboarding"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Onboarding Tracker
                  </a>
                  <a
                    href="/dashboard/admin/certificate-generator"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Certificate Generator
                  </a>
                  <a
                    href="/dashboard/admin/teens"
                    className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
                  >
                    Teen Programme
                  </a>
                </>
              )}

              {/* Common link */}
              <Link
                href="/"
                className="block py-2.5 px-4 text-[#512d7c] hover:bg-[#f2b42c]/10 rounded-lg transition"
              >
                Back to Home
              </Link>
            </nav>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}