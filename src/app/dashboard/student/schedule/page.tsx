import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import CalendarSlider from "../CalendarSlider";
import GroupStudyStudent from "@/components/group-study/GroupStudyStudent";

export default async function StudentSchedulePage() {
  const supabase = await createServer();
  const { data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-slate-800">
      
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-8">
        
        <div className="text-left bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-6 bg-[#512d7c] rounded-full" />
            <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight uppercase">
              Study Planner
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-2 pl-4">
            Plan when you&apos;ll study each day, tick hours off as you finish them, and study with classmates in your group.
          </p>
        </div>

        <div className="w-full">
          <CalendarSlider />
        </div>

        {/* Group study with classmates under the same tutor */}
        <GroupStudyStudent />
        
      </div>
    </div>
  );
}