import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

const optionalText = z.string().trim().max(2000).optional();

// Shape of the certificate-generator form payload.
const CertificateSchema = z.object({
  id: z.string().trim().min(3).max(64),
  fullName: z.string().trim().min(1).max(200),
  trackName: z.string().trim().min(1).max(300),
  courseScope: z.string().trim().min(1).max(2000),
  completionDate: z.string().trim().min(1).max(100),
  // Required, and an empty field must not become 0%.
  averageScore: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().min(0).max(100)
  ),
  // An empty field means "not provided", not 0%.
  attendanceRate: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().min(0).max(100).optional()
  ),
  weeklyBreakdown: optionalText,
  disciplineComment: optionalText,
  teamworkComment: optionalText,
  hostComment: optionalText,
  ceoComment: optionalText,
  verificationStatus: z.string().trim().max(40).default("verified"),
  // Optional link to a student, so it shows on their Certificates page.
  userId: z.string().uuid().optional(),
  certificateType: z.enum(["prep", "business", "main", "other"]).optional(),
  courseId: z.coerce.number().int().positive().nullable().optional(),
}).refine((c) => !c.userId || c.certificateType, {
  message: "certificateType is required when issuing to a student",
  path: ["certificateType"],
});

export async function POST(req: Request) {
  // Only admins may issue certificates.
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = CertificateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join("; "),
      },
      { status: 400 }
    );
  }
  const c = parsed.data;
  const db = createAdminClient();

  if (c.userId) {
    const { data: student } = await db.from("profiles").select("id").eq("id", c.userId).maybeSingle();
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
  }

  // Block duplicates: one certificate per person per track, whether or not it is
  // linked to a student account. Compare names/tracks ignoring case and spacing.
  const norm = (s: string | null | undefined) => (s ?? "").toLowerCase().replace(/\s+/g, " ").trim();
  const firstWord = norm(c.fullName).split(" ")[0].replace(/[%_\\]/g, "\\$&");
  const { data: sameName, error: lookupError } = await db
    .from("admin_ledgers")
    .select("id, full_name, track_name")
    .ilike("full_name", `%${firstWord}%`);
  if (lookupError) {
    console.error("Certificate duplicate check failed:", lookupError.message);
    return NextResponse.json({ error: "Could not check for existing certificates. Try again." }, { status: 500 });
  }
  const existing = (sameName ?? []).find(
    (r) => norm(r.full_name) === norm(c.fullName) && norm(r.track_name) === norm(c.trackName)
  );
  if (existing) {
    return NextResponse.json(
      { error: `${c.fullName.trim()} already has a certificate for this track (ID ${existing.id}).` },
      { status: 409 }
    );
  }

  // Map camelCase form fields to the admin_ledgers columns.
  const { error } = await db.from("admin_ledgers").insert({
    id: c.id,
    full_name: c.fullName,
    track_name: c.trackName,
    course_scope: c.courseScope,
    completion_date: c.completionDate,
    average_score: c.averageScore,
    attendance_rate: c.attendanceRate ?? null,
    weekly_breakdown: c.weeklyBreakdown ?? null,
    discipline_comment: c.disciplineComment ?? null,
    teamwork_comment: c.teamworkComment ?? null,
    host_comment: c.hostComment ?? null,
    ceo_comment: c.ceoComment ?? null,
    verification_status: c.verificationStatus,
    user_id: c.userId ?? null,
    certificate_type: c.certificateType ?? null,
    course_id: c.certificateType === "main" ? c.courseId ?? null : null,
  });

  if (error) {
    console.error("Certificate insert failed:", error.message);
    const duplicate = error.code === "23505";
    return NextResponse.json(
      {
        error: duplicate
          ? error.message.includes("one_per_student_track")
            ? "This student already has an official certificate for this track."
            : "A certificate with this ID already exists."
          : error.message,
      },
      { status: duplicate ? 409 : 400 }
    );
  }

  return NextResponse.json({ success: true, message: "Record deployed successfully!" });
}
