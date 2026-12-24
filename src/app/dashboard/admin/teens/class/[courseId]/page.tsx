// /dashboard/admin/teens/class/:courseId — admins read and moderate a teen
// class channel (hidden messages stay visible here, struck through).
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ClassChannel from "@/components/family/ClassChannel";
import { getRole, getVerifiedUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function AdminTeenClassPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const id = Number(courseId);
  if (!Number.isFinite(id)) notFound();
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  if ((await getRole(user.id)) !== "admin") redirect("/dashboard");
  const { data: course } = await createAdminClient().from("courses").select("title").eq("id", id).maybeSingle();
  if (!course) notFound();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-4">
        <div className="pt-12 lg:pt-0">
          <Link href="/dashboard/admin/teens" className="text-sm text-[#512d7c] underline">
            ← Teen Programme
          </Link>
          <h1 className="text-2xl font-extrabold text-[#512d7c] mt-1">{course.title}: teen class channel</h1>
        </div>
        <ClassChannel courseId={id} me={user.id} canModerate canPost={false} />
      </div>
    </div>
  );
}
