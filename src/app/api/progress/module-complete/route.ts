// POST /api/progress/module-complete  { moduleId }
// Called by the website and the app right after a quiz finishes a module.
// The server checks the module really is done (all lessons read + quiz passed),
// then, once per learner per module, sends a well-done email from the CEO with
// a link to the next module, plus a notice in Messages. Teens: the teen gets the
// notice and their parent gets the email. Web (cookie) or app (Bearer).
import { NextResponse } from "next/server";
import { requireUserFromRequest } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { deliverableEmail } from "@/lib/mail";
import { emailLayout, esc, sendEmail, siteUrl } from "@/lib/onboarding";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ACTION = "module.completed_email";

const ceoSignOff =
  `<br><br>Keep going. Every module you finish brings you closer to your certificate and your goals.` +
  `<br><br><strong style="color:#512d7c">Scorefield</strong><br>` +
  `<span style="color:#64748b;font-size:12px">Chief Executive Officer, DGG Academy</span>`;

export async function POST(req: Request) {
  const guard = await requireUserFromRequest(req);
  if (!guard.ok) return guard.response;
  if (guard.role !== "student" && guard.role !== "teen") return NextResponse.json({ ok: true, skipped: "not a learner" });

  const b = (await req.json().catch(() => null)) as { moduleId?: unknown } | null;
  const moduleId = typeof b?.moduleId === "string" ? b.moduleId : "";
  if (!UUID.test(moduleId)) return NextResponse.json({ error: "Invalid module." }, { status: 400 });

  const db = createAdminClient();
  const userId = guard.user.id;

  // Really done?
  const { data: prog } = await db
    .from("user_module_progress")
    .select("lessons_completed, assessments_completed")
    .eq("user_id", userId)
    .eq("module_id", moduleId)
    .maybeSingle();
  if (!prog?.lessons_completed || !prog.assessments_completed) return NextResponse.json({ ok: true, skipped: "not done" });

  // Once per module.
  const { data: already } = await db
    .from("audit_log")
    .select("id")
    .eq("actor_id", userId)
    .eq("action", ACTION)
    .eq("subject_id", moduleId)
    .limit(1);
  if (already?.length) return NextResponse.json({ ok: true, skipped: "already sent" });
  // Claim it first so two quick calls can't both send.
  await db.from("audit_log").insert({ actor_id: userId, action: ACTION, subject_type: "course_module", subject_id: moduleId, details: {} });

  const { data: mod } = await db.from("course_modules").select("id, course_id, title").eq("id", moduleId).maybeSingle();
  if (!mod) return NextResponse.json({ ok: true, skipped: "no module" });
  const [{ data: course }, { data: mods }, { data: me }] = await Promise.all([
    db.from("courses").select("id, title, course_type, is_free").eq("id", mod.course_id).maybeSingle(),
    db.from("course_modules").select("id, title, sort_order").eq("course_id", mod.course_id).order("sort_order"),
    db.from("profiles").select("full_name, email").eq("id", userId).maybeSingle(),
  ]);
  const list = mods ?? [];
  const idx = list.findIndex((m) => m.id === moduleId);
  const n = idx + 1;
  const next = idx >= 0 ? list[idx + 1] : undefined;
    const courseTitle = course?.title ?? "your course";

  // Paid main courses open modules by tier (same rule as the course page). If the
  // next module isn't in their tier yet, point them to the upgrade instead of a locked page.
  let lockedNext = false;
  const cType = String(course?.course_type ?? "").toLowerCase();
  const tiered =
    next &&
    !cType.startsWith("teen_") &&
    !["precourse", "prep_course", "prep"].includes(cType) &&
    !cType.includes("business") &&
    !(course?.is_free === true || cType.includes("free") || cType.includes("resource"));
  if (tiered) {
    const { data: enr } = await db
      .from("enrollments")
      .select("access_tier, unlocked_modules")
      .eq("student_id", userId)
      .eq("course_id", mod.course_id)
      .eq("payment_status", "paid")
      .maybeSingle();
    const tier = String(enr?.access_tier ?? "").toLowerCase();
    const override = Number(enr?.unlocked_modules);
    const unlocked =
      override > 0 ? override : tier === "advance" ? Math.max(7, list.length) : tier === "standard" ? 4 : 2;
    lockedNext = n + 1 > unlocked;
  }

  // Teens: first name from the teen profile; the parent gets the email.
  const teen = guard.role === "teen";
  let first = (me?.full_name || "there").split(" ")[0];
  let parent: { id: string; email: string | null; full_name: string | null } | null = null;
  if (teen) {
    const { data: t } = await db.from("teen_profiles").select("first_name, parent_id").eq("user_id", userId).maybeSingle();
    if (t?.first_name) first = t.first_name;
    if (t?.parent_id) {
      const { data: p } = await db.from("profiles").select("id, email, full_name").eq("id", t.parent_id).maybeSingle();
      parent = p ?? null;
    }
  }

    const nextLine = next
    ? lockedNext
      ? `Next up: Module ${n + 1}, ${next.title}. It's part of the next plan, so upgrade when you're ready to keep going.`
      : `Next up: Module ${n + 1}, ${next.title}.`
    : `That was the last module, so you've finished every module in ${courseTitle}! Our team will check your work for your certificate.`;
    const href = !next
    ? `${siteUrl()}/dashboard/certificates`
    : lockedNext
      ? `${siteUrl()}/dashboard/courses/${mod.course_id}?upgrade=true&tier=${n + 1 <= 4 ? "standard" : "advance"}`
      : `${siteUrl()}/dashboard/learning/${mod.course_id}/${next.id}`;

  // 1) Notice in Messages (the learner).
  const now = new Date().toISOString();
  const { data: thread } = await db
    .from("mail_threads")
    .insert({
      student_id: userId,
      created_by: null,
      kind: "notice",
      subject: `Well done! You finished Module ${n}: ${mod.title}`.slice(0, 150),
      student_unread: true,
      admin_unread: false,
      last_message_at: now,
    })
    .select("id")
    .single();
  if (thread) {
    await db.from("mail_messages").insert({
      thread_id: thread.id,
      sender_id: null,
      from_admin: true,
      body:
        `Congratulations, ${first}! You've finished Module ${n}: ${mod.title} in ${courseTitle}. You read every lesson and passed the quiz.\n\n` +
        `${nextLine}\n\nKeep going. Every module you finish brings you closer to your certificate and your goals.\n\nScorefield\nChief Executive Officer, DGG Academy`,
    });
  }

  // 2) Email: the learner, or a teen's parent.
  const to = deliverableEmail(teen ? parent?.email : me?.email);
  if (to) {
    const greet = teen ? (parent?.full_name || "there").split(" ")[0] : first;
    await sendEmail({
      to: [to],
      subject: teen ? `${first} finished Module ${n} of ${courseTitle}` : `Well done! You finished Module ${n} of ${courseTitle}`,
      html: emailLayout({
        heading: teen ? `${esc(first)} finished a module 🎉` : "You finished a module 🎉",
        intro:
          `Hi ${esc(greet)},<br><br>` +
          (teen
            ? `Great news: ${esc(first)} has finished <strong>Module ${n}: ${esc(mod.title)}</strong> in <strong>${esc(courseTitle)}</strong>, reading every lesson and passing the quiz.`
            : `Congratulations! You've finished <strong>Module ${n}: ${esc(mod.title)}</strong> in <strong>${esc(courseTitle)}</strong>. You read every lesson and passed the quiz.`) +
          `<br><br>${esc(nextLine)}` +
          ceoSignOff,
        button: next
                    ? { label: teen ? `Module ${n + 1} is ready` : lockedNext ? `Unlock Module ${n + 1}` : `Start Module ${n + 1}`, href: teen ? `${siteUrl()}/family` : href }
          : { label: teen ? "Open DGG Academy" : "See my certificates", href: teen ? `${siteUrl()}/family` : href },
        footer: "You get this email each time a module is finished. Replies to this email are not monitored.",
      }),
    });
  }
  return NextResponse.json({ ok: true, sent: true });
}
