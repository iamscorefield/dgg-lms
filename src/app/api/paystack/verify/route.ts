// POST /api/paystack/verify  { reference }
// Called by the browser right after the Paystack popup succeeds, so access is
// unlocked instantly without waiting for the webhook. The server re-checks the
// payment directly with Paystack; the browser is never trusted.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { applySuccessfulCharge, fetchVerifiedTransaction, isTeenCharge } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  // Teens never pay. Parents may only confirm Teen Programme charges (checked below).
  if (guard.role === "teen") {
    return NextResponse.json({ error: "Teen Programme payments are arranged by the parent with DGG." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { reference?: unknown };
  const reference = typeof body.reference === "string" ? body.reference.trim() : "";
  if (!reference || reference.length > 200) {
    return NextResponse.json({ error: "A valid payment reference is required" }, { status: 400 });
  }

  const tx = await fetchVerifiedTransaction(reference);
  if (!tx) {
    return NextResponse.json(
      { error: "Payment not confirmed by Paystack yet" },
      { status: 402 }
    );
  }

  if (guard.role === "parent" && !isTeenCharge(tx)) {
    return NextResponse.json({ error: "Teen Programme payments are arranged by the parent with DGG." }, { status: 403 });
  }

  const result = await applySuccessfulCharge(tx, guard.user.id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ success: true, applied: result.applied });
}
