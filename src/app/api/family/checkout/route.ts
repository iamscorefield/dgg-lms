// POST /api/family/checkout  { childId, kind: "prep" | "main" | "upgrade", courseId?, tier? }
// "upgrade" moves a paid Main course to a higher level for the price difference.
// Starts a Paystack payment for one of the parent's children (parent PIN needed).
// Prices come from the server, never the browser. The child gets access once
// the payment is confirmed (by /api/paystack/verify or the webhook), through
// applySuccessfulCharge in src/lib/payments.ts.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { jsonError, ownedTeen, requireUnlockedParent } from "@/lib/family";
import { TEEN_PREP_PACKAGE_NGN, normalizeMainTier, teenUpgradeFee } from "@/lib/payments";

export const dynamic = "force-dynamic";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export async function POST(req: Request) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const parent = guard.caller;
  if (!parent.email) return jsonError("Your account has no email address for the receipt.");

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return jsonError("Payments are not set up yet.", 500);

  const b = (await req.json().catch(() => ({}))) as {
    childId?: unknown;
    kind?: unknown;
    courseId?: unknown;
    tier?: unknown;
  };
  const childId = typeof b.childId === "string" ? b.childId : "";
  const teen = childId ? await ownedTeen(parent.id, childId) : null;
  if (!teen) return jsonError("Child not found.", 404);
  if (teen.status !== "active") {
    return jsonError("You can pay once our team has approved this child's profile.", 409);
  }

  const db = createAdminClient();
  const { data: paidRows } = await db
    .from("enrollments")
    .select("course_id")
    .eq("student_id", childId)
    .eq("payment_status", "paid");
  const paid = new Set((paidRows ?? []).map((r) => r.course_id));

  let amountNgn = 0;
  let label = "";
  const metadata: Record<string, unknown> = {
    programme: "teen",
    user_id: parent.id,
    child_id: childId,
  };

  if (b.kind === "prep") {
    const { data: prep } = await db
      .from("courses")
      .select("id")
      .eq("course_type", "teen_prep")
      .eq("status", "published");
    if (!prep?.length) return jsonError("The Prep package is not open yet.", 404);
    if (prep.every((c) => paid.has(c.id))) return jsonError(`${teen.first_name} already has the Prep package.`, 409);
    amountNgn = TEEN_PREP_PACKAGE_NGN;
    label = "Teen Prep package";
    metadata.teen_kind = "prep";
  } else if (b.kind === "main") {
    const courseId = Number(b.courseId);
    const tier = normalizeMainTier(b.tier);
    if (!Number.isFinite(courseId) || courseId <= 0 || !tier) return jsonError("Pick a course and a level.");
    const { data: course } = await db
      .from("courses")
      .select("id, title, course_type, status, basic_price, standard_price, advance_price")
      .eq("id", courseId)
      .maybeSingle();
    if (!course || course.course_type !== "teen_main" || course.status !== "published") {
      return jsonError("Course not found.", 404);
    }
    if (paid.has(course.id)) {
      return jsonError(`${teen.first_name} is already enrolled. Message us to change level.`, 409);
    }
    amountNgn = Number(course[`${tier}_price`] ?? 0);
    if (!amountNgn) return jsonError("This level has no price yet.", 409);
    label = `${course.title} (${tier})`;
    Object.assign(metadata, { teen_kind: "main", course_id: course.id, tier });
  } else if (b.kind === "upgrade") {
    const courseId = Number(b.courseId);
    const tier = normalizeMainTier(b.tier);
    if (!Number.isFinite(courseId) || courseId <= 0 || !tier) return jsonError("Pick a course and a level.");
    const [{ data: course }, { data: enrol }] = await Promise.all([
      db
        .from("courses")
        .select("id, title, course_type, status, basic_price, standard_price, advance_price")
        .eq("id", courseId)
        .maybeSingle(),
      db
        .from("enrollments")
        .select("access_tier")
        .eq("student_id", childId)
        .eq("course_id", courseId)
        .eq("payment_status", "paid")
        .maybeSingle(),
    ]);
    if (!course || course.course_type !== "teen_main" || course.status !== "published") {
      return jsonError("Course not found.", 404);
    }
    const from = normalizeMainTier(enrol?.access_tier);
    if (!enrol || !from) return jsonError(`${teen.first_name} is not enrolled in this course yet.`, 409);
    amountNgn = teenUpgradeFee(course, from, tier);
    if (!amountNgn) return jsonError("Pick a higher level than the current one.", 409);
    label = `${course.title} upgrade (${from} to ${tier})`;
    Object.assign(metadata, { teen_kind: "upgrade", course_id: course.id, tier, from_tier: from });
  } else {
    return jsonError("Pick what to pay for.");
  }

  metadata.description = `${label} for ${teen.first_name}`;
  const origin = new URL(req.url).origin;
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: parent.email,
      amount: Math.round(amountNgn * 100),
      currency: "NGN",
      callback_url: `${origin}/family/children?paid=1`,
      metadata,
    }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    data?: { authorization_url?: string; reference?: string };
  };
  if (!res.ok || !json.status || !json.data?.authorization_url) {
    console.error("family checkout: Paystack initialize failed", res.status);
    return jsonError("Could not start the payment. Please try again.", 502);
  }

  return NextResponse.json({ url: json.data.authorization_url, reference: json.data.reference });
}
