// /dashboard/admin/progress — how far every student and Teen Programme learner
// has got in each course, grouped by package (Free, Prep, Business, Advanced,
// Teen). Refreshes itself every 20 seconds so admins see progress as it happens.
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getRole, getVerifiedUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { loadLearnerProgress } from "@/lib/admin-progress";
import ProgressClient from "./ProgressClient";

export const dynamic = "force-dynamic";

// Kept outside the component body (render must stay pure).
const nowIso = () => new Date().toISOString();

export default async function AdminProgressPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getVerifiedUser();
  if (!user) redirect("/login");
  if ((await getRole(user.id)) !== "admin") redirect("/dashboard");

    const [learners, params] = await Promise.all([loadLearnerProgress(createAdminClient()), searchParams]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="admin" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 space-y-6 min-w-0">
        <div>
          <h1 className="text-3xl font-extrabold text-[#512d7c]">Learning Progress</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            How far each student and Teen Programme learner has got in every course they&apos;re in. The bar moves with each
            lesson read and reaches 100% when the module quizzes are passed.
          </p>
        </div>
        <ProgressClient learners={learners} loadedAt={nowIso()} initialQuery={params?.q ?? ""} />
      </div>
    </div>
  );
}
