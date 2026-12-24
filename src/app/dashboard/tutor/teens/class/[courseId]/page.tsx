// /dashboard/tutor/teens/class/:courseId — tutor's view of a teen class channel.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ClassChannel from "@/components/family/ClassChannel";
import { createServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export default async function TutorTeenClassPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const id = Number(courseId);
  if (!Number.isFinite(id)) notFound();
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roster } = await supabase.rpc("tutor_teen_roster");
  const course = (roster ?? []).find((r) => r.course_id === id);
  if (!course) redirect("/dashboard/tutor/teens");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="tutor" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-4">
        <div className="pt-12 lg:pt-0">
          <Link href="/dashboard/tutor/teens" className="text-sm text-[#512d7c] underline">
            ← Teen Programme
          </Link>
          <h1 className="text-2xl font-extrabold text-[#512d7c] mt-1">{course.course_title}: teen class channel</h1>
        </div>
        <ClassChannel courseId={id} me={user.id} />
      </div>
    </div>
  );
}
