// src/app/api/my-details/route.ts
// "Finish your details" on the waiting pages.
// GET:  which sign-up details the caller hasn't given yet.
// POST: saves them. Only empty details are filled in; nothing already given is changed here.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { validPhone } from "@/lib/assessment";
import { HEARD_FROM } from "@/lib/onboarding-config";
import { DETAILS_FOR, DETAIL_MAX, EDUCATION_OPTIONS, OPTIONAL, type DetailKey } from "@/lib/signup-details";

async function missingFor(userId: string): Promise<{ role: string; missing: DetailKey[]; hasApplication: boolean } | null> {
  const db = createAdminClient();
  const [profile, application, followup, booking] = await Promise.all([
    db.from("profiles").select("role, phone, whatsapp_number, institution_name, discipline, education_level").eq("id", userId).maybeSingle(),
    db.from("tutor_applications").select("experience, qualifications, motivation").eq("user_id", userId).limit(1).maybeSingle(),
    db.from("onboarding_followups").select("heard_from").eq("user_id", userId).maybeSingle(),
    db.from("assessment_bookings").select("phone").eq("user_id", userId).maybeSingle(),
  ]);
  const failed = profile.error || application.error || followup.error || booking.error;
  if (failed) throw failed;
  const p = profile.data;
  if (!p) return null;
  const have: Record<DetailKey, string | null | undefined> = {
    phone: p.phone || p.whatsapp_number || booking.data?.phone,
    institution_name: p.institution_name,
    discipline: p.discipline,
    education_level: p.education_level,
    experience: application.data?.experience,
    qualifications: application.data?.qualifications,
    motivation: application.data?.motivation,
    heard_from: followup.data?.heard_from,
  };
  return {
    role: p.role ?? "",
    missing: (DETAILS_FOR[p.role ?? ""] ?? []).filter((k) => !have[k]?.trim()),
    hasApplication: Boolean(application.data),
  };
}

export async function GET() {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  try {
    const found = await missingFor(guard.user.id);
    return NextResponse.json({ missing: found?.missing ?? [] });
  } catch (e) {
    console.error("my-details GET:", e);
    return NextResponse.json({ error: "We couldn't load your details." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const userId = guard.user.id;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;

  try {
    const found = await missingFor(userId);
    if (!found) return NextResponse.json({ error: "We couldn't find your account." }, { status: 404 });

    const given: Partial<Record<DetailKey, string>> = {};
    for (const k of found.missing) {
      const v = typeof body?.[k] === "string" ? (body[k] as string).trim().slice(0, DETAIL_MAX[k]) : "";
      if (v) given[k] = v;
      else if (!OPTIONAL.includes(k)) return NextResponse.json({ error: "Please fill in every box.", field: k }, { status: 400 });
    }
    if (given.phone && !validPhone(given.phone)) {
      return NextResponse.json({ error: "Please enter a valid phone or WhatsApp number.", field: "phone" }, { status: 400 });
    }
    if (given.education_level && !EDUCATION_OPTIONS.some((o) => o.value === given.education_level)) {
      return NextResponse.json({ error: "Please choose your level of education.", field: "education_level" }, { status: 400 });
    }
    if (given.heard_from && !(HEARD_FROM as readonly string[]).includes(given.heard_from)) delete given.heard_from;

    const db = createAdminClient();
    const profile = {
      ...(given.phone && { whatsapp_number: given.phone }),
      ...(given.institution_name && { institution_name: given.institution_name }),
      ...(given.discipline && { discipline: given.discipline }),
      ...(given.education_level && { education_level: given.education_level }),
    };
    if (Object.keys(profile).length) {
      const { error } = await db.from("profiles").update(profile).eq("id", userId);
      if (error) throw error;
    }
    const application = {
      ...(given.experience && { experience: given.experience }),
      ...(given.qualifications && { qualifications: given.qualifications }),
      ...(given.motivation && { motivation: given.motivation }),
    };
    if (Object.keys(application).length) {
      const { error } = found.hasApplication
        ? await db.from("tutor_applications").update(application).eq("user_id", userId)
        : await db.from("tutor_applications").insert({
            user_id: userId, experience: "", qualifications: "", motivation: "", ...application, status: "pending",
          });
      if (error) throw error;
    }
    if (given.heard_from) {
      // Optional, and the follow-up row is made by the sign-up step, so a miss here is fine.
      const { error } = await db.from("onboarding_followups").update({ heard_from: given.heard_from }).eq("user_id", userId);
      if (error) console.error("my-details heard_from:", error.message);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("my-details POST:", e);
    return NextResponse.json({ error: "We couldn't save your details. Please try again." }, { status: 500 });
  }
}
