// Admin overview: live numbers, what needs attention now, and shortcuts to
// every admin page. The editing itself lives on each page (courses, tutors...).
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  BookOpen,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Inbox,
  Mail,
  MessagesSquare,
  PhoneCall,
  ShieldCheck,
  UserCog,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type Shortcut = { href: string; label: string; hint: string; Icon: LucideIcon };

const GROUPS: { title: string; items: Shortcut[] }[] = [
  {
    title: "People",
    items: [
      { href: "/dashboard/admin/students", label: "Students & parents", hint: "Status, message or delete", Icon: Users },
      { href: "/dashboard/admin/tutors", label: "Tutors", hint: "Applications, status, reports", Icon: UserCog },
      { href: "/dashboard/admin/teens", label: "Teen Programme", hint: "Approve teens, courses, tutors", Icon: UsersRound },
      { href: "/dashboard/admin/assignments", label: "Assign 1-to-1 tutors", hint: "Link or switch tutors", Icon: ClipboardList },
    ],
  },
  {
    title: "Learning",
    items: [
      { href: "/dashboard/admin/courses", label: "Courses", hint: "Add and edit courses", Icon: BookOpen },
      { href: "/dashboard/admin/progress", label: "Learning progress", hint: "Live progress, PDF reports", Icon: GraduationCap },
      { href: "/dashboard/admin/certificate-generator", label: "Certificates", hint: "Issue and check certificates", Icon: Award },
      { href: "/dashboard/admin/community", label: "Community", hint: "Topics and moderation", Icon: MessagesSquare },
    ],
  },
  {
    title: "Messages & enquiries",
    items: [
      { href: "/dashboard/admin/messages", label: "Messages", hint: "Notices, replies, campaigns", Icon: Mail },
      { href: "/dashboard/admin/enquiries", label: "Enquiries", hint: "Contact and mentorship requests", Icon: Inbox },
      { href: "/dashboard/admin/onboarding", label: "Onboarding & calls", hint: "Book-a-call and new sign-ups", Icon: PhoneCall },
    ],
  },
  {
    title: "Money",
    items: [
      { href: "/dashboard/admin/payments", label: "Payments & enrolments", hint: "Paystack, tiers, free access", Icon: CreditCard },
    ],
  },
];

export default async function AdminDashboardServer() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");

    // Counts only (no personal data), read with the service role after the admin check above.
  const db = createAdminClient();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const head = { count: "exact" as const, head: true };
  const [students, tutors, teens, courses, paid, apps, teensPending, unread, consults, mentorship, signups, concerns] =
    await Promise.all([
      count(db.from("profiles").select("id", head).eq("role", "student").or("status.is.null,status.eq.active")),
      count(db.from("profiles").select("id", head).eq("role", "tutor").or("status.is.null,status.eq.active")),
      count(db.from("teen_profiles").select("user_id", head).eq("status", "active")),
      count(db.from("courses").select("id", head)),
      count(db.from("enrollments").select("id", head).eq("payment_status", "paid")),
      count(db.from("tutor_applications").select("id", head).eq("status", "pending")),
      count(db.from("teen_profiles").select("user_id", head).eq("status", "pending")),
      count(db.from("mail_threads").select("id", head).eq("admin_unread", true)),
      count(db.from("consultation_requests").select("id", head).eq("status", "new")),
      count(db.from("mentorship_requests").select("id", head).eq("status", "pending")),
      count(db.from("onboarding_followups").select("id", head).eq("status", "new")),
      count(db.from("safeguarding_concerns").select("id", head).eq("status", "open")),
    ]);

  const stats = [
    { label: "Active students", value: students },
    { label: "Active teens", value: teens },
    { label: "Active tutors", value: tutors },
    { label: "Courses", value: courses },
    { label: "Paid enrolments", value: paid },
  ];

  const attention = [
    { n: concerns, label: "Open safeguarding concerns", href: "/dashboard/admin/teens", Icon: ShieldCheck, urgent: true },
    { n: apps, label: "Tutor applications to review", href: "/dashboard/admin/tutors#applications", Icon: UserCog },
    { n: teensPending, label: "Teens waiting for approval", href: "/dashboard/admin/teens", Icon: UsersRound },
    { n: unread, label: "Unread messages", href: "/dashboard/admin/messages", Icon: Mail },
    { n: consults, label: "New book-a-call requests", href: "/dashboard/admin/onboarding", Icon: PhoneCall },
    { n: signups, label: "New sign-ups to follow up", href: "/dashboard/admin/onboarding", Icon: FileText },
    { n: mentorship, label: "Mentorship requests", href: "/dashboard/admin/enquiries", Icon: Inbox },
  ].filter((a) => a.n > 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c]">DGG Academy Admin</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">
            Welcome back, {(profile?.full_name || "Admin").split(" ")[0]}
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{s.label}</p>
              <p className="mt-1 text-2xl sm:text-3xl font-black text-[#512d7c]">{s.value}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-500">Needs attention</h2>
          {attention.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {attention.map((a) => (
                <Link
                  key={a.label}
                  href={a.href}
                  className={`flex items-center gap-3 rounded-2xl border p-4 transition hover:shadow-sm ${
                    a.urgent ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-black ${
                      a.urgent ? "bg-red-600 text-white" : "bg-[#f2b42c] text-[#512d7c]"
                    }`}
                  >
                    {a.n}
                  </span>
                  <span className={`text-sm font-bold ${a.urgent ? "text-red-700" : "text-amber-800"}`}>{a.label} →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
              All clear. Nothing is waiting for you right now.
            </p>
          )}
        </section>

        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-slate-500">{g.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {g.items.map(({ href, label, hint, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition hover:border-[#512d7c]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#512d7c] text-white group-hover:bg-[#f2b42c] group-hover:text-[#512d7c] transition">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#512d7c]">{label}</span>
                    <span className="block text-xs text-slate-500">{hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
