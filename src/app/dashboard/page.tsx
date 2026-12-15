// app/dashboard/page.tsx
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const supabase = await createServer();

  // getUser() validates the token with Supabase Auth (getSession() only reads the cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const authUserId = user.id;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, status, terms_accepted_at")
    .eq("id", authUserId)
    .maybeSingle();

  if (profileError) {
    // Never guess a role when the database errors: that is how admins and
    // tutors used to land on the student dashboard. Surface it instead.
    console.error("Error loading profile for dashboard:", profileError);
    throw new Error("We couldn't load your account. Please refresh, or contact support.");
  }

  const role = profile?.role;
  const status = profile?.status;

  if (role === "admin") {
    redirect("/dashboard/admin");
  }

  if (role === "parent") {
    redirect("/family");
  }

  if (role === "teen") {
    redirect("/dashboard/teen");
  }

  if (role === "pending_tutor") {
    redirect("/pending-approval");
  }

  if (role === "tutor") {
    if ((status && status !== "active") || !profile?.terms_accepted_at) {
      redirect("/pending-approval");
    }
    redirect("/dashboard/tutor");
  }

  if (role === "student") {
    if (status && status !== "active") {
      redirect("/dashboard/student/pending");
    }
    redirect("/dashboard/student");
  }

  console.warn(
    "Dashboard fallback: missing profile or unknown role, sending to /dashboard/student/pending for user id",
    authUserId,
    "role:",
    role ?? "none"
  );
  redirect("/dashboard/student/pending");
}