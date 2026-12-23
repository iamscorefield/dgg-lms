// src/lib/auth-guards.ts
// Caller verification for route handlers and server actions.
// Uses auth.getUser(), which validates the JWT with Supabase Auth
// (getSession() only reads the cookie and must not be trusted on the server).
import "server-only";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createServer } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

export type AppRole = "student" | "tutor" | "admin" | "pending_tutor" | "parent" | "teen";

export type GuardResult =
  | { ok: true; user: User; role: AppRole | null }
  | { ok: false; response: NextResponse };

export async function getVerifiedUser(): Promise<User | null> {
  const supabase = await createServer();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

export async function getRole(userId: string): Promise<AppRole | null> {
  const { data } = await createAdminClient()
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return (data?.role as AppRole | undefined) ?? null;
}

/** Any signed-in user. */
export async function requireUser(): Promise<GuardResult> {
  const user = await getVerifiedUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not authenticated" }, { status: 401 }),
    };
  }
  return { ok: true, user, role: await getRole(user.id) };
}

/**
 * Like requireUser, but also accepts the mobile app's login:
 * "Authorization: Bearer <access token>" (checked with Supabase Auth).
 */
export async function requireUserFromRequest(req: Request): Promise<GuardResult> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return requireUser();
  const { data, error } = await createAdminClient().auth.getUser(token);
  if (error || !data.user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Not authenticated" }, { status: 401 }),
    };
  }
  return { ok: true, user: data.user, role: await getRole(data.user.id) };
}

/** Signed-in user whose profile role is 'admin'. */
export async function requireAdmin(): Promise<GuardResult> {
  const result = await requireUser();
  if (!result.ok) return result;
  if (result.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return result;
}
