// src/proxy.ts (Next 16 name for middleware)
// 1. Keeps the Supabase login session fresh on every dashboard request.
// 2. Gate: only approved users reach dashboard pages, and only their own area.
//      admin                         -> everywhere
//      tutor (active + terms)        -> /dashboard/tutor/*
//      student (active)              -> student pages (everything else)
//      teen (Teen Programme)         -> /dashboard/teen, course player, certificates
//      parent                        -> /family (no dashboard pages)
//      anyone not approved yet       -> /dashboard, which routes them to their
//                                       pending / approval page
// Data access is still enforced separately by Row Level Security.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

function redirectTo(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Mirror refreshed cookies onto the request (for this render)
          // and the response (for the browser).
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getUser() validates the token with Supabase Auth and refreshes it when
  // expired (getSession() only reads the cookie and is not trustworthy here).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = req.nextUrl.pathname;

  // /family pages check the signed family cookie and PINs themselves (the
  // profile picker also works for a signed-in child); only refresh here.
  if (path === "/family" || path.startsWith("/family/")) return res;

  // Signed-out visitors never reach dashboard pages.
  if (!user) return redirectTo(req, "/login");

  // /dashboard itself is the router; it sends everyone to the right place.
  if (path === "/dashboard" || path === "/dashboard/") return res;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, status, terms_accepted_at")
    .eq("id", user.id)
    .maybeSingle();

  // On a database error let the page decide (it fails safely) rather than
  // locking a valid user out.
  if (error) return res;

  const role = profile?.role ?? null;
  const active = profile?.status === "active" || profile?.status == null;

  if (role === "admin") return res;

  const inAdmin = path.startsWith("/dashboard/admin");
  const inTutor = path.startsWith("/dashboard/tutor");

  if (inAdmin) return redirectTo(req, "/dashboard");

    // Messages (progress reports and notices) is shared by students, teens and parents.
  const inMessages = path === "/dashboard/student/messages";

  if (role === "parent") return inMessages ? res : redirectTo(req, "/family");

  if (role === "teen") {
    const inTeen = path.startsWith("/dashboard/teen");
    if (!active) return inTeen ? res : redirectTo(req, "/dashboard/teen");
        // The adult certificates page doesn't know teen courses; teens have their own.
    if (path.startsWith("/dashboard/certificates")) return redirectTo(req, "/dashboard/teen/certificates");
        const allowed = inTeen || inMessages || path.startsWith("/dashboard/learning/");
    return allowed ? res : redirectTo(req, "/dashboard/teen");
  }

  if (role === "tutor") {
    if (!active || !profile?.terms_accepted_at) return redirectTo(req, "/pending-approval");
    // Approved tutors may also read course lessons (the database checks each lesson),
    // and open Messages (performance reports from the team).
    if (inTutor || inMessages || path.startsWith("/dashboard/learning/")) return res;
    return redirectTo(req, "/dashboard/tutor");
  }

  if (role === "student") {
    if (inTutor) return redirectTo(req, "/dashboard");
    if (!active) {
      return path.startsWith("/dashboard/student/pending") ? res : redirectTo(req, "/dashboard/student/pending");
    }
    return res;
  }

  // pending_tutor, unknown role or missing profile.
  return redirectTo(req, "/dashboard");
}

export const config = {
  matcher: ["/dashboard/:path*", "/family", "/family/:path*"],
};
