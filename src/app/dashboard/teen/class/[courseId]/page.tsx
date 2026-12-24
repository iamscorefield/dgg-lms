// /dashboard/teen/class/:courseId — the class channel for a teen's course.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ClassChannel from "@/components/family/ClassChannel";
import { createServer } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export default async function TeenClassPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const id = Number(courseId);
  if (!Number.isFinite(id)) notFound();
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/teen-login");

  const { data: enr } = await supabase
    .from("enrollments")
    .select("course_id, courses(title)")
    .eq("student_id", user.id)
    .eq("course_id", id)
    .eq("payment_status", "paid")
    .maybeSingle();
  if (!enr) redirect("/dashboard/teen");
  const title = (enr.courses as { title?: string } | null)?.title ?? "My class";

  return (
    <div className="flex min-h-screen bg-[#f8f5fc]">
      <Sidebar role="teen" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-4">
        <div className="pt-12 lg:pt-0">
          <Link href="/dashboard/teen" className="text-sm text-[#512d7c] underline">
            ← My learning
          </Link>
          <h1 className="text-2xl font-extrabold text-[#512d7c] mt-1">{title}: class chat</h1>
        </div>
        <ClassChannel courseId={id} me={user.id} />
      </div>
    </div>
  );
}
