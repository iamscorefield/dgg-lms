// src/lib/payments.ts
// Single source of truth for turning a *verified* Paystack charge into access.
// Used by both the Paystack webhook and the /api/paystack/verify route, so a
// payment is applied identically whichever arrives first (idempotent).
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";
import type { TablesInsert } from "@/lib/database.types";
import { logAudit } from "@/lib/audit";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

/** Fixed-price bundles, in NGN. Keep in sync with the intro pages. */
export const BUNDLE_PRICES_NGN = {
  prep: 75_000,
  business: 100_000,
} as const;

export type Bundle = keyof typeof BUNDLE_PRICES_NGN;

/** Teen Programme: one payment for the whole Prep package (every published teen_prep course). */
export const TEEN_PREP_PACKAGE_NGN = 55_000;
export type MainTier = "basic" | "standard" | "advance";

export type PaystackTransaction = {
  status?: string;
  reference: string;
  amount: number; // kobo
  currency?: string;
  metadata?: Record<string, unknown> | string | null;
};

export type ApplyResult =
  | { ok: true; applied: string }
  | { ok: false; status: number; error: string };

export function normalizeMainTier(raw: unknown): MainTier | null {
  const val = String(raw ?? "").toLowerCase().trim();
  return val === "basic" || val === "standard" || val === "advance" ? val : null;
}

const TIER_RANK: Record<MainTier, number> = { basic: 1, standard: 2, advance: 3 };
export function tierRank(t: MainTier): number {
  return TIER_RANK[t];
}

/** Teen Main upgrade fee: the difference between the two level prices (NGN). */
export function teenUpgradeFee(
  course: { basic_price: number | null; standard_price: number | null; advance_price: number | null },
  from: MainTier,
  to: MainTier
): number {
  const p = (t: MainTier) => Number(course[`${t}_price`] ?? 0);
  return tierRank(to) > tierRank(from) && p(to) > 0 ? p(to) - p(from) : 0;
}

export function unlockedModulesForTier(tier: MainTier): number {
  if (tier === "basic") return 2;
  if (tier === "standard") return 4;
  return 7;
}

export function parseMetadata(raw: PaystackTransaction["metadata"]): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return raw;
}

/** Recognises both the legacy `tier` field and the `course_bundle` field the intro pages send. */
function resolveBundle(meta: Record<string, unknown>): Bundle | null {
  const tier = String(meta.tier ?? "").toLowerCase();
  const bundle = String(meta.course_bundle ?? "").toLowerCase();
  if (tier === "prep" || bundle === "dgg_prep_main") return "prep";
  if (tier === "business" || bundle === "dgg_business_main") return "business";
  return null;
}

/** Server-to-server check with Paystack; never trust the browser's word that a payment succeeded. */
export async function fetchVerifiedTransaction(
  reference: string
): Promise<PaystackTransaction | null> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not configured");

  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${secret}` }, cache: "no-store" }
  );
  if (!res.ok) return null;

  const json = (await res.json()) as { status?: boolean; data?: PaystackTransaction };
  if (!json.status || !json.data || json.data.status !== "success") return null;
  return json.data;
}

/**
 * Apply a successful Paystack charge. `expectedUserId`, when given, must match
 * the charge's metadata (stops one user claiming another user's payment).
 */
export async function applySuccessfulCharge(
  tx: PaystackTransaction,
  expectedUserId?: string
): Promise<ApplyResult> {
  const meta = parseMetadata(tx.metadata);
  const userId = typeof meta.user_id === "string" ? meta.user_id : null;
  const amountKobo = Number(tx.amount || 0);

  if (!userId) return { ok: false, status: 400, error: "Missing user_id in metadata" };
  if (expectedUserId && expectedUserId !== userId) {
    return { ok: false, status: 403, error: "Payment belongs to a different user" };
  }
  if (tx.currency && tx.currency !== "NGN") {
    return { ok: false, status: 400, error: "Unsupported currency" };
  }

  const db = createAdminClient();

  // CASE 0: Teen Programme, paid by the parent for one of their children.
  if (meta.programme === "teen") return applyTeenCharge(db, tx, meta, userId, amountKobo);

  // CASE 1: fixed-price bundle (Prep / Business)
  const bundle = resolveBundle(meta);
  if (bundle) {
    if (amountKobo < BUNDLE_PRICES_NGN[bundle] * 100) {
      return { ok: false, status: 400, error: "Amount mismatch" };
    }
    const field = bundle === "prep" ? { prep_paid: true } : { business_paid: true };
    const { error } = await db.from("profiles").update(field).eq("id", userId);
    if (error) {
      console.error("applySuccessfulCharge: bundle update failed", error);
      return { ok: false, status: 500, error: "Database update failed" };
    }
    return { ok: true, applied: bundle };
  }

  // CASE 2: course enrollment (optionally tiered)
  const courseId = Number(meta.course_id);
  if (!Number.isFinite(courseId) || courseId <= 0) {
    return { ok: false, status: 400, error: "Missing course_id metadata" };
  }

  const { data: course, error: courseError } = await db
    .from("courses")
    .select("id, course_type, price, basic_price, standard_price, advance_price")
    .eq("id", courseId)
    .maybeSingle();

  if (courseError || !course) return { ok: false, status: 404, error: "Course not found" };

  const isMain = String(course.course_type ?? "").toLowerCase() === "main";
  const tier = isMain ? normalizeMainTier(meta.main_tier ?? meta.tier) : null;

  const tierPrice = (t: MainTier) =>
    t === "basic" ? Number(course.basic_price ?? course.price ?? 0) : Number(course[`${t}_price`] ?? 0);
  const expectedNgn = tier ? tierPrice(tier) : Number(course.price ?? 0);

  // Existing paid enrolment: an upgrade costs only the difference between the tiers.
  const { data: existing } = tier
    ? await db
        .from("enrollments")
        .select("id, access_tier, payment_reference")
        .eq("student_id", userId)
        .eq("course_id", courseId)
        .eq("payment_status", "paid")
        .maybeSingle()
    : { data: null };
  const currentTier = normalizeMainTier(existing?.access_tier);
  if (existing && tier && currentTier && existing.payment_reference === tx.reference) {
    return { ok: true, applied: `course:${courseId}:${currentTier}` }; // same charge seen twice
  }
  const isUpgrade = !!(tier && currentTier && tierRank(tier) > tierRank(currentTier));
  const amountOk = (ngn: number) => amountKobo === Math.round(ngn * 100);
  if (isUpgrade) {
    // Accept the difference, or the full new-tier price (older checkout pages charged that).
    const diff = expectedNgn - tierPrice(currentTier!);
    if (!(diff > 0 && amountOk(diff)) && !amountOk(expectedNgn)) {
      return { ok: false, status: 400, error: "Amount mismatch" };
    }
  } else if (expectedNgn > 0 && !amountOk(expectedNgn)) {
    return { ok: false, status: 400, error: "Amount mismatch" };
  }
  // Never move a paid student down a tier (e.g. paying for Basic while on Advance).
  const keepTier = tier && currentTier && tierRank(currentTier) > tierRank(tier) ? currentTier : null;

  const fields: TablesInsert<"enrollments"> = {
    student_id: userId,
    course_id: courseId,
    payment_status: "paid",
    payment_reference: tx.reference,
    enrolled_at: new Date().toISOString(),
  };
  const finalTier = keepTier ?? tier;
  if (finalTier) {
    fields.access_tier = finalTier;
    fields.unlocked_modules = unlockedModulesForTier(finalTier);
  }

  // Upsert on the (student_id, course_id) unique key, so a missing pending row
  // can never cause a paid student to be left without an enrollment.
  const { error: upsertError } = await db
    .from("enrollments")
    .upsert(fields, { onConflict: "student_id,course_id" });

  if (upsertError) {
    console.error("applySuccessfulCharge: enrollment upsert failed", upsertError);
    return { ok: false, status: 500, error: "Database update failed" };
  }

  if (isUpgrade && existing) {
    // The enrolment now holds the new receipt; keep the earlier one on record.
    await logAudit(userId, "tier_upgrade", { type: "enrollment", id: existing.id }, {
      course_id: courseId,
      from_tier: currentTier,
      to_tier: tier,
      amount_ngn: amountKobo / 100,
      reference: tx.reference,
      previous_reference: existing.payment_reference,
    });
  }

  return { ok: true, applied: `course:${courseId}${finalTier ? `:${finalTier}` : ""}` };
}

/** Charge made through /api/family/checkout: true when this payment is for a teen. */
export function isTeenCharge(tx: PaystackTransaction): boolean {
  return parseMetadata(tx.metadata).programme === "teen";
}

/**
 * Teen charge: metadata.user_id is the paying parent, metadata.child_id the teen.
 * Everything is re-checked here (the child really is this parent's, the course
 * is a teen course, the amount is the server price), because anyone holding
 * the public key could start a Paystack charge with made-up metadata.
 *  - teen_kind "prep": one package price -> paid enrolment in every published teen_prep course.
 *  - teen_kind "main": tier price of one teen_main course -> paid enrolment with that tier.
 *    Teen courses never use unlocked_modules (all modules open; the tier sets live classes).
 */
async function applyTeenCharge(
  db: ReturnType<typeof createAdminClient>,
  tx: PaystackTransaction,
  meta: Record<string, unknown>,
  parentId: string,
  amountKobo: number
): Promise<ApplyResult> {
  const childId = typeof meta.child_id === "string" ? meta.child_id : null;
  if (!childId) return { ok: false, status: 400, error: "Missing child_id in metadata" };

  const { data: teen } = await db
    .from("teen_profiles")
    .select("user_id")
    .eq("user_id", childId)
    .eq("parent_id", parentId)
    .neq("status", "removed")
    .maybeSingle();
  if (!teen) return { ok: false, status: 403, error: "Child does not belong to this parent" };

  const base = {
    student_id: childId,
    payment_status: "paid",
    payment_reference: tx.reference,
    enrolled_at: new Date().toISOString(),
  };

  if (meta.teen_kind === "prep") {
    if (amountKobo !== TEEN_PREP_PACKAGE_NGN * 100) return { ok: false, status: 400, error: "Amount mismatch" };
    const { data: courses, error } = await db
      .from("courses")
      .select("id")
      .eq("course_type", "teen_prep")
      .eq("status", "published");
    if (error) return { ok: false, status: 500, error: "Database read failed" };
    if (!courses?.length) return { ok: false, status: 404, error: "No Prep courses published" };
    const rows: TablesInsert<"enrollments">[] = courses.map((c) => ({ ...base, course_id: c.id }));
    const { error: upsertError } = await db.from("enrollments").upsert(rows, { onConflict: "student_id,course_id" });
    if (upsertError) {
      console.error("applyTeenCharge: prep upsert failed", upsertError);
      return { ok: false, status: 500, error: "Database update failed" };
    }
    return { ok: true, applied: `teen_prep:${courses.map((c) => c.id).join(",")}` };
  }

  if (meta.teen_kind === "main") {
    const courseId = Number(meta.course_id);
    const tier = normalizeMainTier(meta.tier);
    if (!Number.isFinite(courseId) || courseId <= 0 || !tier) {
      return { ok: false, status: 400, error: "Missing course or tier" };
    }
    const { data: course } = await db
      .from("courses")
      .select("id, course_type, basic_price, standard_price, advance_price")
      .eq("id", courseId)
      .maybeSingle();
    if (!course || course.course_type !== "teen_main") return { ok: false, status: 404, error: "Course not found" };
    const priceNgn = Number(course[`${tier}_price`] ?? 0);
    if (!priceNgn || amountKobo !== Math.round(priceNgn * 100)) {
      return { ok: false, status: 400, error: "Amount mismatch" };
    }
    const { error: upsertError } = await db
      .from("enrollments")
      .upsert({ ...base, course_id: courseId, access_tier: tier }, { onConflict: "student_id,course_id" });
    if (upsertError) {
      console.error("applyTeenCharge: main upsert failed", upsertError);
      return { ok: false, status: 500, error: "Database update failed" };
    }
    return { ok: true, applied: `teen_main:${courseId}:${tier}` };
  }

  if (meta.teen_kind === "upgrade") {
    const courseId = Number(meta.course_id);
    const to = normalizeMainTier(meta.tier);
    const from = normalizeMainTier(meta.from_tier);
    if (!Number.isFinite(courseId) || courseId <= 0 || !to || !from) {
      return { ok: false, status: 400, error: "Missing upgrade details" };
    }
    const [{ data: course }, { data: enrol }] = await Promise.all([
      db.from("courses").select("id, course_type, basic_price, standard_price, advance_price").eq("id", courseId).maybeSingle(),
      db
        .from("enrollments")
        .select("id, access_tier, payment_reference")
        .eq("student_id", childId)
        .eq("course_id", courseId)
        .eq("payment_status", "paid")
        .maybeSingle(),
    ]);
    if (!course || course.course_type !== "teen_main") return { ok: false, status: 404, error: "Course not found" };
    if (!enrol) return { ok: false, status: 409, error: "Child is not enrolled in this course" };
    // Same charge delivered twice (verify + webhook): already applied.
    if (enrol.access_tier === to && enrol.payment_reference === tx.reference) {
      return { ok: true, applied: `teen_upgrade:${courseId}:${to}` };
    }
    if (enrol.access_tier !== from) return { ok: false, status: 409, error: "Current level has changed" };
    const fee = teenUpgradeFee(course, from, to);
    if (!fee || amountKobo !== Math.round(fee * 100)) return { ok: false, status: 400, error: "Amount mismatch" };

    const { error: updError } = await db
      .from("enrollments")
      .update({ access_tier: to, payment_reference: tx.reference })
      .eq("id", enrol.id);
    if (updError) {
      console.error("applyTeenCharge: upgrade failed", updError);
      return { ok: false, status: 500, error: "Database update failed" };
    }
    // Keep the earlier receipt reference on record (the enrolment now holds the new one).
    await logAudit(parentId, "teen_tier_upgrade", { type: "enrollment", id: enrol.id }, {
      teen_id: childId,
      course_id: courseId,
      from_tier: from,
      to_tier: to,
      amount_ngn: fee,
      reference: tx.reference,
      previous_reference: enrol.payment_reference,
    });
    return { ok: true, applied: `teen_upgrade:${courseId}:${to}` };
  }

  return { ok: false, status: 400, error: "Unknown teen payment" };
}
