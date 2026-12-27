import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import GroupStudyTutor from "@/components/group-study/GroupStudyTutor";

export default async function TutorGroupStudyPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status, terms_accepted_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "tutor") redirect("/dashboard");
  if ((profile.status && profile.status !== "active") || !profile.terms_accepted_at) {
    redirect("/pending-approval");
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-slate-800">
      <Sidebar role="tutor" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-8">
        <div className="text-left bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">Group Study Approvals</h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-2">
            Your students plan group study sessions and join each other. Review who has joined, then approve or decline.
          </p>
        </div>
        <GroupStudyTutor />
      </div>
    </div>
  );
}
