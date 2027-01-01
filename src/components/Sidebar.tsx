/* eslint-disable @next/next/no-img-element -- plain <img> on purpose: tiny .ico badge; next/image cannot optimize .ico. */
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useEffect, useState } from "react";
import { createBrowser } from "@/lib/supabase-client";
import { MENU_EVENT } from "@/components/DashboardHeader";
import { countLabel, signOut } from "@/lib/push";
import { useUnread, type Unread } from "@/lib/unread";

type Role = "student" | "tutor" | "admin" | "teen" | "parent";

type Tag = "LIVE" | "NEW" | "FREE";
type NavLink = { label: string; href: string; tag?: Tag; exact?: boolean };
type NavGroup = { label: string; items: NavLink[] };
type NavEntry = NavLink | NavGroup;

const isGroup = (e: NavEntry): e is NavGroup => "items" in e;

// Each role's menu: top-level links, plus groups that fold open to show their sub-links.
const MENUS: Record<Role, NavEntry[]> = {
  student: [
    { label: "My Dashboard", href: "/dashboard/student", exact: true },
    { label: "My Enrolled Courses", href: "/dashboard/student/courses" },
    { label: "Free Resources", href: "/dashboard/free-resources", tag: "FREE" },
    {
      label: "Prep",
      items: [
        { label: "Intro", href: "/dashboard/prep/intro" },
        { label: "Prep Courses", href: "/dashboard/precourse" },
      ],
    },
    {
      label: "Business",
      items: [
        { label: "Intro", href: "/dashboard/business/intro" },
        { label: "Business Courses", href: "/dashboard/business", exact: true },
      ],
    },
    {
      label: "Advance Courses",
      items: [
        { label: "Browse Courses", href: "/dashboard/courses" },
        { label: "In-Progress Tracker", href: "/dashboard/student/in-progress", tag: "LIVE" },
      ],
    },
    {
      label: "My Progress",
      items: [
        { label: "Progress", href: "/dashboard/student/progress" },
        { label: "Study Planner", href: "/dashboard/student/schedule", tag: "NEW" },
        { label: "Certificates & Badges", href: "/dashboard/certificates" },
      ],
    },
    {
      label: "Community",
      items: [
        { label: "Peer Prep Sessions", href: "/dashboard/student/peer-sessions", tag: "NEW" },
        { label: "Peers & Community", href: "/dashboard/student/community" },
        { label: "Tutor Resources", href: "/dashboard/student/resources" },
      ],
    },
    { label: "Messages", href: "/dashboard/student/messages" },
    {
      label: "Account",
      items: [
        { label: "Profile", href: "/dashboard/student/profile" },
        { label: "FAQs", href: "/dashboard/faq" },
      ],
    },
  ],
  tutor: [
    { label: "Tutor Dashboard", href: "/dashboard/tutor", exact: true },
    {
      label: "Teaching",
      items: [
        { label: "My Classes", href: "/dashboard/tutor/classes" },
        { label: "Assigned Students", href: "/dashboard/tutor/students" },
        { label: "1‑to‑1 Sessions", href: "/dashboard/tutor/one-to-one" },
        { label: "Teaching Resources", href: "/dashboard/tutor/resources" },
      ],
    },
    {
      label: "Peer Learning",
      items: [
        { label: "Peer Prep Sessions", href: "/dashboard/tutor/peer-sessions", tag: "NEW" },
        { label: "Group Study Approvals", href: "/dashboard/tutor/group-study", tag: "NEW" },
        { label: "Peer Group Forum", href: "/dashboard/tutor/community" },
      ],
    },
    { label: "Teen Programme", href: "/dashboard/tutor/teens" },
    { label: "Messages", href: "/dashboard/student/messages" },
    { label: "Profile", href: "/dashboard/tutor/profile" },
  ],
  parent: [
    {
      label: "My Children",
      items: [
        { label: "All children", href: "/family/children", exact: true },
        { label: "Add a child", href: "/family/children?add=1" },
      ],
    },
    { label: "Payments & fees", href: "/family/children?view=payments" },
    { label: "Messages", href: "/dashboard/student/messages" },
    {
      label: "Account",
      items: [
        { label: "My settings", href: "/family/children?view=settings" },
        { label: "Safeguarding policy", href: "/safeguarding" },
      ],
    },
  ],
  teen: [
    { label: "My Learning", href: "/dashboard/teen", exact: true },
    { label: "My Certificates", href: "/dashboard/teen/certificates" },
    { label: "Messages", href: "/dashboard/student/messages" },
    { label: "Report a concern", href: "/dashboard/teen#report" },
    { label: "Switch profile", href: "/family" },
  ],
  admin: [
    { label: "Admin Overview", href: "/dashboard/admin", exact: true },
    { label: "Messages", href: "/dashboard/admin/messages" },
    {
      label: "Courses & Learning",
      items: [
        { label: "Manage Courses", href: "/dashboard/admin/courses" },
        { label: "Learning Progress", href: "/dashboard/admin/progress" },
        { label: "Certificate Generator", href: "/dashboard/admin/certificate-generator" },
      ],
    },
    {
      label: "People",
      items: [
        { label: "Manage Students", href: "/dashboard/admin/students" },
        { label: "Manage Tutors", href: "/dashboard/admin/tutors" },
        { label: "Assign Tutors & 1‑to‑1", href: "/dashboard/admin/assignments" },
        { label: "Onboarding Tracker", href: "/dashboard/admin/onboarding" },
        { label: "Teen Programme", href: "/dashboard/admin/teens" },
      ],
    },
    {
      label: "Payments & Support",
      items: [
        { label: "Payments & Enrollments", href: "/dashboard/admin/payments" },
        { label: "Enquiries", href: "/dashboard/admin/enquiries" },
        { label: "Community Forum Topics", href: "/dashboard/admin/community" },
      ],
    },
  ],
};

const TAG_STYLE: Record<Tag, string> = {
  LIVE: "bg-purple-100 text-[#512d7c]",
  NEW: "bg-amber-100 text-amber-800",
  FREE: "bg-emerald-100 text-emerald-800",
};

// Links with a ?query or #hash share a page with another link, so they never show as "current".
function isActive(link: NavLink, path: string) {
  if (/[?#]/.test(link.href)) return false;
  return link.exact ? path === link.href : path === link.href || path.startsWith(link.href + "/");
}

// Puts each unread number on the menu link for its page, or the nearest page above it
// (a teen class goes on "My Learning"). Tutor chat opens from the person's dashboard.
function menuCounts(role: Role, unread: Unread): Record<string, number> {
  const hrefs = MENUS[role].flatMap((e) => (isGroup(e) ? e.items : [e])).map((l) => l.href);
  const out: Record<string, number> = {};
  for (const [key, n] of Object.entries(unread)) {
    const page = key === "chat" ? `/dashboard/${role}` : key;
    const href = hrefs
      .filter((h) => page === h || page.startsWith(h + "/"))
      .sort((a, b) => b.length - a.length)[0];
    if (href) out[href] = (out[href] ?? 0) + n;
  }
  return out;
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center">
      {countLabel(n)}
      <span className="sr-only"> unread</span>
    </span>
  );
}

export default function Sidebar({ role: roleProp }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  // Groups the user has opened or closed by hand; the rest follow the current page.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const supabase = createBrowser();
  // Shared student pages (course player, certificates) pass role="student";
  // Teen Programme learners get their own, smaller menu.
  // The shared Messages page also serves parents.
  const [detected, setDetected] = useState<Role | null>(null);
  const role: Role = detected ?? roleProp;
  const counts = menuCounts(role, useUnread());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user || roleProp === "admin") return;
      const { data } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
      if (!cancelled && (data?.role === "teen" || data?.role === "parent" || data?.role === "tutor")) setDetected(data.role);
    })();
    return () => {
      cancelled = true;
    };
  }, [roleProp, supabase]);

    // The Menu button sits in the dashboard header on phones.
  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    window.addEventListener(MENU_EVENT, toggle);
    return () => window.removeEventListener(MENU_EVENT, toggle);
  }, []);

  const handleLogout = async () => {
    await signOut();
    // Full page load so nothing signed-in stays in memory.
    window.location.replace("/login");
  };

  const linkClass = (active: boolean, sub = false) =>
    `flex items-center justify-between gap-2 rounded-lg transition text-[#512d7c] ${
      sub ? "py-2 px-3 text-[13px]" : "py-2.5 px-4"
    } ${active ? "bg-[#f2b42c]/10 font-bold" : "hover:bg-[#f2b42c]/10"}`;

  const renderLink = (link: NavLink, sub = false) => {
    const active = isActive(link, pathname);
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        className={linkClass(active, sub)}
      >
        <span>{link.label}</span>
        {link.tag && (
          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${TAG_STYLE[link.tag]}`}>
            {link.tag}
          </span>
        )}
        <Count n={counts[link.href] ?? 0} />
      </Link>
    );
  };

  const renderGroup = (group: NavGroup) => {
    const holdsCurrent = group.items.some((l) => isActive(l, pathname));
    const isOpen = toggled[group.label] ?? holdsCurrent;
    const id = `nav-${role}-${group.label.replace(/\W+/g, "-").toLowerCase()}`;
    return (
      <div key={group.label}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setToggled((t) => ({ ...t, [group.label]: !isOpen }))}
          className={`w-full flex items-center justify-between gap-2 py-2.5 px-4 rounded-lg transition text-[#512d7c] bg-transparent border-0 cursor-pointer text-left text-sm ${
            holdsCurrent ? "font-bold" : "font-medium"
          } hover:bg-[#f2b42c]/10`}
        >
          <span>{group.label}</span>
          {!isOpen && <Count n={group.items.reduce((sum, l) => sum + (counts[l.href] ?? 0), 0)} />}
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-90" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M7.2 14.8a.75.75 0 0 1 0-1.06L10.94 10 7.2 6.26a.75.75 0 1 1 1.06-1.06l4.27 4.27a.75.75 0 0 1 0 1.06l-4.27 4.27a.75.75 0 0 1-1.06 0Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {isOpen && (
          <div id={id} className="mt-1 ml-4 pl-2 border-l-2 border-purple-100 space-y-1">
            {group.items.map((l) => renderLink(l, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
            {/* Logout: top-right on desktop; on phones it sits at the bottom of the sidebar. */}
      <button
        type="button"
        onClick={handleLogout}
        className="hidden lg:block fixed top-4 right-4 z-40 px-4 py-2 bg-[#f2b42c] text-black text-sm font-bold rounded-full shadow-md hover:bg-[#d9a123] transition cursor-pointer border-0"
      >
        Logout
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 z-30 max-lg:z-[9990] ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Make inner content scrollable */}
        <div className="h-full flex flex-col">
          {/* Logo (fixed at top of sidebar) */}
          <div className="p-4 lg:p-6 flex items-center gap-2 lg:gap-3 shrink-0 text-left">
            <img
              src="/images/logo-crest.png"
              alt="DGG Academy"
              className="h-10 w-10 lg:h-12 lg:w-12 shrink-0 object-contain"
              onError={(e) => {
                e.currentTarget.src =
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23512d7c'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3C/svg%3E";
              }}
            />
                        <span className="whitespace-nowrap text-lg lg:text-xl font-bold text-[#512d7c]">DGG Academy</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="lg:hidden ml-auto h-9 w-9 shrink-0 rounded-full bg-slate-100 text-slate-600 text-lg leading-none border-0 cursor-pointer"
            >
              ×
            </button>
          </div>

          {/* Scrollable nav area */}
          <div className="flex-1 overflow-y-auto px-6 pb-6 text-left">
            <nav className="space-y-1.5 text-sm font-medium">
              {MENUS[role].map((entry) => (isGroup(entry) ? renderGroup(entry) : renderLink(entry)))}

              {role === "parent" && (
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
              )}

              
                        </nav>
          </div>

          {/* Phones: Logout at the bottom of the menu. */}
          <div className="lg:hidden shrink-0 border-t border-slate-100 p-4">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 bg-[#f2b42c] text-black text-sm font-bold rounded-full shadow-md hover:bg-[#d9a123] transition cursor-pointer border-0"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {open && <div className="fixed inset-0 bg-black/50 z-[9989] lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
