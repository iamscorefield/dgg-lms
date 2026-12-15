// src/lib/teen-data.ts — data export and anonymisation for data requests.
import "server-only";
import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase-admin";
import { teenLoginEmail } from "@/lib/family";

/** Everything we hold about one person (no PIN hashes), as plain JSON. */
export async function exportPersonData(subjectId: string) {
  const db = createAdminClient();
  const { data: profile } = await db
    .from("profiles")
    .select("id, full_name, email, role, status, whatsapp_number, created_at")
    .eq("id", subjectId)
    .maybeSingle();
  if (!profile) return null;

  if (profile.role === "teen") {
    const [teen, consents, enrollments, progress, certificates, sessions, messages] = await Promise.all([
      db
        .from("teen_profiles")
        .select("first_name, last_name, date_of_birth, gender, school, state, track, interests, username, avatar, status, created_at")
        .eq("user_id", subjectId)
        .maybeSingle(),
      db.from("teen_consents").select("consent_type, granted, policy_version, created_at").eq("teen_id", subjectId).order("created_at"),
      db.from("enrollments").select("course_id, payment_status, payment_reference, enrolled_at, courses(title)").eq("student_id", subjectId),
      db.from("user_module_progress").select("*").eq("user_id", subjectId),
      db.from("certifications").select("id, track_name, completion_date, average_assessment_score, verification_status").eq("user_id", subjectId),
      db.from("one_on_one_sessions").select("scheduled_at, status").eq("student_id", subjectId),
      db.from("teen_class_messages").select("course_id, body, created_at").eq("sender_id", subjectId).order("created_at"),
    ]);
    return {
      exported_at: new Date().toISOString(),
      account_type: "Teen Programme learner",
      profile: { first_name: teen.data?.first_name, status: profile.status, created_at: profile.created_at },
      details: teen.data,
      consents_given_by_parent: consents.data,
      enrolments_and_payments: enrollments.data,
      learning_progress: progress.data,
      certificates: certificates.data,
      classes: sessions.data,
      class_channel_messages: messages.data,
    };
  }

  const [settings, policies, children, requests] = await Promise.all([
    db.from("parent_settings").select("phone, weekly_progress_email, created_at").eq("user_id", subjectId).maybeSingle(),
    db.from("policy_acceptances").select("policy, version, accepted_at, source").eq("user_id", subjectId),
    db.from("teen_profiles").select("first_name, status, created_at").eq("parent_id", subjectId),
    db.from("data_requests").select("request_type, status, created_at").eq("requested_by", subjectId),
  ]);
  return {
    exported_at: new Date().toISOString(),
    account_type: profile.role,
    profile,
    settings: settings.data,
    policies_accepted: policies.data,
    children: children.data,
    data_requests: requests.data,
  };
}

/**
 * Anonymise a Teen Programme learner. Removes what identifies the child and
 * disables the login for good. Keeps (without the name) what we must hold:
 * consent records, payments, safeguarding records and the audit trail.
 * Birth date is cut to the year, for anonymous programme statistics.
 */
export async function anonymiseTeen(teenId: string) {
  const db = createAdminClient();
  const { data: teen } = await db.from("teen_profiles").select("date_of_birth").eq("user_id", teenId).maybeSingle();
  if (!teen) throw new Error("Teen not found");
  const tag = randomBytes(4).toString("hex");

  const { error: e1 } = await db
    .from("teen_profiles")
    .update({
      first_name: "Deleted",
      last_name: "learner",
      date_of_birth: `${teen.date_of_birth.slice(0, 4)}-01-01`,
      gender: null,
      school: null,
      state: "N/A",
      track: null,
      interests: null,
      username: `deleted_${tag}`,
      pin_hash: "disabled", // matches no PIN
      avatar: "owl",
      status: "removed",
    })
    .eq("user_id", teenId);
  if (e1) throw new Error(e1.message);

  await db.from("profiles").update({ full_name: "Deleted learner", whatsapp_number: null }).eq("id", teenId);
  await db
    .from("teen_class_messages")
    .update({ body: "[message removed]", sender_name: "Deleted", hidden_at: new Date().toISOString() })
    .eq("sender_id", teenId);
  await db.auth.admin.updateUserById(teenId, {
    email: teenLoginEmail(),
    user_metadata: { full_name: "Deleted learner" },
    ban_duration: "876000h",
  });
}
