// src/lib/call-slots.ts
// Which call slots are still free. Assessment bookings and free consultation
// requests share the same timetable (src/lib/assessment.ts), so a time taken by
// one is not offered to the other. Server only.
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";
import { assessmentSlots, slotFromDateTime } from "@/lib/assessment";

/** Open slots (ISO). Pass a user id to keep that person's own assessment time open to them. */
export async function openCallSlots(exceptUserId?: string): Promise<string[]> {
  const all = assessmentSlots();
  if (!all.length) return [];
  const db = createAdminClient();
  const firstDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(all[0]));
  const [bookings, consults] = await Promise.all([
    db
      .from("assessment_bookings")
      .select("user_id, slot_start")
      .gte("slot_start", all[0])
      .lte("slot_start", all[all.length - 1]),
    db
      .from("consultation_requests")
      .select("preferred_date, preferred_time, status")
      .gte("preferred_date", firstDate)
      .neq("status", "closed"),
  ]);
  const taken = new Set<string>();
  for (const b of bookings.data ?? []) {
    if (b.user_id !== exceptUserId) taken.add(new Date(b.slot_start).toISOString());
  }
  for (const c of consults.data ?? []) {
    const s = slotFromDateTime(c.preferred_date, c.preferred_time);
    if (s) taken.add(s);
  }
  return all.filter((s) => !taken.has(s));
}
