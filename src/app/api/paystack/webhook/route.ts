import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { applySuccessfulCharge, type PaystackTransaction } from "@/lib/payments";

export const dynamic = "force-dynamic";

function isValidSignature(body: string, signature: string): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;

  const expected = crypto.createHmac("sha512", secret).update(body).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  // Raw body is required for the HMAC check.
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";

  if (!isValidSignature(body, signature)) {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  let event: { event?: string; data?: PaystackTransaction };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.event !== "charge.success" || !event.data) {
    // Acknowledge events we don't act on so Paystack stops retrying them.
    return NextResponse.json({ received: true }, { status: 200 });
  }

  // Signature verified: this is Paystack talking, so the admin client is used inside.
  const result = await applySuccessfulCharge(event.data);

  if (!result.ok) {
    console.error("Paystack webhook: could not apply charge", {
      reference: event.data.reference,
      error: result.error,
    });
    // 4xx = bad data (don't retry); 5xx = our DB failed (Paystack will retry).
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ received: true, applied: result.applied }, { status: 200 });
}
