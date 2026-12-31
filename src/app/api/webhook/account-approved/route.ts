// POST /api/webhook/account-approved
// Called only by the database trigger private.notify_account_approved()
// when a student or tutor is approved. Sends the "you're approved" email.
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { guideAttachment } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

const BodySchema = z.object({ user_id: z.string().uuid() });

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string
  );
}

function approvalEmailHtml(name: string, role: "student" | "tutor", loginUrl: string): string {
  const isTutor = role === "tutor";
  const intro = isTutor
    ? "Great news! Your application to teach at DGG Academy has been approved. Your tutor dashboard is now open."
    : "Great news! Your DGG Academy account has been approved. Your student dashboard is now open.";
  const steps = isTutor
    ? [
        "Log in and accept the tutor terms (one-time step).",
        "See your assigned students and classes.",
        "Upload teaching resources and run 1-to-1 and group sessions.",
        "Approve your students' group study sessions.",
      ]
    : [
        "Log in to your student dashboard.",
        "Start with the free courses or unlock Prep, Business or an Advanced career track.",
        "Plan your learning schedule and join group study with classmates.",
        "Track your progress and earn your certificate.",
      ];

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Your account is approved</title></head>
<body style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f7f5fa;padding:20px;margin:0;color:#1a1a1a;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:24px;border:1px solid #e9e3f0;overflow:hidden;">
        <div style="background-color:#512d7c;padding:36px 32px;text-align:center;border-bottom:5px solid #f2b42c;">
      <img src="${new URL(loginUrl).origin}/images/logo-crest.png" width="64" height="64" alt="DGG Academy" style="display:block;margin:0 auto 14px;border:0">
      <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:800;letter-spacing:0.5px;">D-GLOBAL GROWTHFIELD</h1>
      <p style="color:#f2b42c;margin:8px 0 0 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.15em;">...Inspired by Growth</p>
    </div>
    <div style="padding:36px 32px;line-height:1.7;font-size:15px;color:#333333;">
      <h2 style="color:#512d7c;font-size:22px;font-weight:700;margin-top:0;">Your account is approved 🎉</h2>
      <p>Hi ${escapeHtml(name)},</p>
      <p>${intro}</p>
      <p style="font-weight:700;color:#512d7c;margin-bottom:6px;">What to do next:</p>
      <ol style="padding-left:20px;margin-top:0;">
        ${steps.map((s) => `<li style="margin-bottom:6px;">${s}</li>`).join("")}
      </ol>
            <p style="background:#fdf3dc;border-left:3px solid #f2b42c;padding:10px 14px;border-radius:0 8px 8px 0;font-size:14px;">📎 Your <strong>${isTutor ? "Tutor" : "Student"} Guide</strong> (PDF) is attached. It shows how everything works, step by step.</p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${loginUrl}" style="display:inline-block;background-color:#512d7c;color:#ffffff;text-decoration:none;font-weight:800;padding:14px 32px;border-radius:12px;font-size:14px;letter-spacing:0.05em;">Log in to your dashboard</a>
      </div>
      <p style="font-size:13px;color:#64748b;">If the button doesn't work, copy this link into your browser:<br><a href="${loginUrl}" style="color:#512d7c;">${loginUrl}</a></p>
      <p style="margin-top:28px;">Welcome aboard,<br><strong>The DGG Academy Team</strong></p>
    </div>
  </div>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  // Only the database trigger knows this secret.
  const expectedSecret = process.env.WELCOME_WEBHOOK_SECRET;
  if (!expectedSecret || req.headers.get("x-webhook-secret") !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.RESEND_API_KEY) {
    console.error("Approval email not sent: RESEND_API_KEY is not set on this deployment.");
    return NextResponse.json({ error: "Email service not configured" }, { status: 500 });
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // Re-read the profile: only email users who really are approved right now.
  const { data: profile, error } = await createAdminClient()
    .from("profiles")
    .select("email, full_name, role, status")
    .eq("id", parsed.data.user_id)
    .maybeSingle();

  if (error) {
    console.error("Approval email: profile lookup failed:", error.message);
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
  if (!profile?.email || profile.status !== "active" || (profile.role !== "student" && profile.role !== "tutor")) {
    return NextResponse.json({ skipped: true });
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://learning.dglobalgrowthfield.com").replace(/\/$/, "");
  const role = profile.role as "student" | "tutor";
  const name = profile.full_name?.trim() || (role === "tutor" ? "Tutor" : "Learner");

  const { error: sendError } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "DGG Academy <no-reply@dglobalgrowthfield.com>",
    to: [profile.email],
    subject:
      role === "tutor"
        ? "You're approved to teach at DGG Academy 🎉"
        : "Your DGG Academy account is approved 🎉",
        html: approvalEmailHtml(name, role, `${siteUrl}/login`),
    attachments: [guideAttachment(role)],

  });

  if (sendError) {
    console.error("Approval email failed:", sendError.message);
    return NextResponse.json({ error: "Email failed" }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
