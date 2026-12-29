// GET /api/consultation/slots
// Open call times for the public "Book a FREE consultation call" pop-up:
// the same timetable as assessment calls, minus times already taken.
// Returns only times (ISO), never who booked them.
import { NextResponse } from "next/server";
import { openCallSlots } from "@/lib/call-slots";

export const dynamic = "force-dynamic";

export async function GET() {
  const slots = await openCallSlots();
  return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
}
