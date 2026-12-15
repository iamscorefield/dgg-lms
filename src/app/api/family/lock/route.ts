// POST /api/family/lock            leave My Children: parent PIN needed again
// POST /api/family/lock {forget}   also forget this device's family (sign-out)
import { NextResponse } from "next/server";
import { clearFamilyCookies, clearParentUnlocked } from "@/lib/family";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { forget?: unknown };
  if (b.forget === true) await clearFamilyCookies();
  else await clearParentUnlocked();
  return NextResponse.json({ ok: true });
}
