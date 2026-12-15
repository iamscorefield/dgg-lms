// src/lib/audit.ts — Teen Programme audit trail (who did what, when).
// Server-only; writes with the service role. Never throws: an audit failure
// must not block the action itself, but it is logged loudly.
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";
import type { Json } from "@/lib/database.types";

export async function logAudit(
  actorId: string | null,
  action: string,
  subject: { type: string; id: string | number } | null,
  details?: Record<string, Json | undefined>
) {
  try {
    const { error } = await createAdminClient()
      .from("audit_log")
      .insert({
        actor_id: actorId,
        action,
        subject_type: subject?.type ?? null,
        subject_id: subject ? String(subject.id) : null,
        details: (details ?? null) as Json,
      });
    if (error) console.error("AUDIT LOG WRITE FAILED", action, error.message);
  } catch (e) {
    console.error("AUDIT LOG WRITE FAILED", action, e);
  }
}
