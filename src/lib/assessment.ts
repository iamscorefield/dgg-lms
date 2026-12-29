// src/lib/assessment.ts
// The assessment-call timetable new students and tutors book from on their
// pending page. Times are Nigeria time (Africa/Lagos, UTC+1 all year, no daylight saving).
// Change the numbers here to open different days or hours.

export const ASSESSMENT = {
  /** First day calls are taken (team resumes). */
  firstDay: "2027-01-11",
  /** Days of the week calls are taken: 1 = Monday, 2 = Tuesday, 4 = Thursday. */
  weekdays: [1, 2, 4],
  /** Call hours: 10:00am to 12:30pm. */
  startMinutes: 10 * 60,
  endMinutes: 12 * 60 + 30,
  /** Each call slot (calls run 10-15 minutes). */
  slotMinutes: 15,
  /** How far ahead people can book. */
  daysAhead: 21,
  /** A slot must be at least this far away to book or change it. */
  minLeadMinutes: 120,
};

const LAGOS_OFFSET_MIN = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Today's date in Lagos as a UTC-midnight Date. */
function lagosDay(now: Date): Date {
  const l = new Date(now.getTime() + LAGOS_OFFSET_MIN * 60000);
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()));
}

/** Every bookable slot start (ISO, UTC) from now, before removing taken ones. */
export function assessmentSlots(now = new Date()): string[] {
  const first = new Date(`${ASSESSMENT.firstDay}T00:00:00Z`);
  const today = lagosDay(now);
  const from = today > first ? today : first;
  const earliest = now.getTime() + ASSESSMENT.minLeadMinutes * 60000;
  const out: string[] = [];
  for (let d = 0; d < ASSESSMENT.daysAhead; d++) {
    const day = new Date(from.getTime() + d * DAY_MS);
    if (!ASSESSMENT.weekdays.includes(day.getUTCDay())) continue;
    for (let m = ASSESSMENT.startMinutes; m + ASSESSMENT.slotMinutes <= ASSESSMENT.endMinutes; m += ASSESSMENT.slotMinutes) {
      const t = day.getTime() + (m - LAGOS_OFFSET_MIN) * 60000;
      if (t >= earliest) out.push(new Date(t).toISOString());
    }
  }
  return out;
}

/** The slot can still be booked or changed (far enough ahead). */
export function slotIsChangeable(iso: string, now = new Date()): boolean {
  return new Date(iso).getTime() >= now.getTime() + ASSESSMENT.minLeadMinutes * 60000;
}

/** "Monday 11 January" in Lagos. */
export function slotDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** "10:15am" in Lagos. */
export function slotTime(iso: string): string {
  return new Date(iso)
    .toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit", hour12: true })
    .replace(" ", "")
    .toLowerCase();
}

/** "Monday 11 January, 10:15am (Nigeria time)". */
export function slotLabel(iso: string): string {
  return `${slotDay(iso)}, ${slotTime(iso)} (Nigeria time)`;
}

/** Accepts local or international numbers: digits, spaces, +, -, brackets. */
export function validPhone(raw: string): boolean {
  return /^\+?[0-9 ()-]{7,20}$/.test(raw.trim()) && raw.replace(/\D/g, "").length >= 7;
}

/** WhatsApp link for a phone number; Nigerian numbers starting 0 get +234. */
export function whatsappLink(raw: string | null | undefined, text?: string): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0") && digits.length === 11) digits = `234${digits.slice(1)}`;
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
