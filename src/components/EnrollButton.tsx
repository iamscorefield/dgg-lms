// src/components/EnrollButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { track, trackLabel } from "@/lib/analytics";

export type MainTierKey = "basic" | "standard" | "advance";

type EnrollButtonProps = {
  courseId: number;
  isFree: boolean | null;
  selectedTier?: MainTierKey | null;
  tierPrice?: number | null;
  isUpgrade?: boolean;
  label?: string;
};

async function postJson(url: string, body: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: res.ok, error: data.error };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

/** Ask the server to confirm the payment with Paystack. Retries briefly in case Paystack is still settling. */
async function confirmPayment(reference: string): Promise<boolean> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const result = await postJson("/api/paystack/verify", { reference });
    if (result.ok) return true;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  return false;
}

export function EnrollButton({
  courseId,
  isFree,
  selectedTier = null,
  tierPrice = null,
  isUpgrade = false,
  label,
}: EnrollButtonProps) {
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  async function handleClick() {
    if (processing) return;
    setProcessing(true);

    try {
      const supabase = createBrowser();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        toast.error("Login first to enroll");
        setProcessing(false);
        return;
      }

      // 1) Load full course row
      const { data: course, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId)
        .single();

      if (error || !course) {
        console.error("Course not found for payment:", error);
        toast.error("Could not load course info");
        setProcessing(false);
        return;
      }

      const isMainCourse =
        String(course.course_type || "").toLowerCase() === "main";

      // Resolve exact price to charge
      let priceToCharge = Number(course.price || 0);

      if (isMainCourse && selectedTier) {
        if (tierPrice && tierPrice > 0) {
          priceToCharge = Number(tierPrice);
        } else if (selectedTier === "basic") {
          priceToCharge = Number(course.basic_price ?? course.price ?? 0);
        } else if (selectedTier === "standard") {
          priceToCharge = Number(course.standard_price ?? 0);
        } else if (selectedTier === "advance") {
          priceToCharge = Number(course.advance_price ?? 0);
        }
      }

      if (isFree || !priceToCharge || priceToCharge <= 0) {
        if (isMainCourse && !isFree) {
          toast.error("Price for the selected tier has not been configured yet.");
          setProcessing(false);
          return;
        }

        const freeResult = await postJson("/api/enroll", { courseId, mode: "free" });
        if (!freeResult.ok) {
          toast.error(freeResult.error || "Could not enroll. Please try again.");
          setProcessing(false);
          return;
        }
        toast.success("Enrolled successfully!");
        router.push(`/dashboard/learning/${courseId}`);
        return;
      }

      // 2) Record a pending enrollment server-side (never downgrades a paid one)
      const pendingResult = await postJson("/api/enroll", { courseId, mode: "pending" });
      if (!pendingResult.ok) {
        toast.error(pendingResult.error || "Could not start enrollment. Please try again.");
        setProcessing(false);
        return;
      }

      // 3) Launch Paystack inline popup
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        console.error("Missing NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY");
        toast.error("Payment is not configured. Contact support.");
        setProcessing(false);
        return;
      }

      if (typeof window === "undefined" || !window.PaystackPop) {
        console.error("Paystack script not loaded");
        toast.error("Payment not ready yet. Please wait a moment and try again.");
        setProcessing(false);
        return;
      }

      const userEmail = session.user.email ?? "no-email@placeholder.com";
      const reference = `DGG-${courseId}-${Date.now()}`;

      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: userEmail,
        amount: Math.round(priceToCharge * 100), // NGN → kobo
        currency: "NGN",
        reference,
        metadata: {
          user_id: session.user.id,
          course_id: courseId,
          main_tier: isMainCourse && selectedTier ? selectedTier : undefined,
          tier: isMainCourse && selectedTier ? selectedTier : undefined,
          is_upgrade: isUpgrade,
          training_type: "dashboard_course",
        },
        // Paystack inline expects a plain (non-async) function here.
        callback: (response) => {
          const paidRef = response?.reference || reference;
          toast.loading("Confirming your payment...", { id: "pay-confirm" });

          confirmPayment(paidRef).then((confirmed) => {
            toast.dismiss("pay-confirm");
            if (confirmed) {
              // GA4 purchase: verified payment only, no personal or card data.
              track("purchase", {
                transaction_id: paidRef,
                value: priceToCharge,
                currency: "NGN",
                items: [
                  {
                    item_id: String(courseId),
                    item_name: String(course.title ?? `Course ${courseId}`),
                    item_category: trackLabel(course.course_type),
                    item_variant: isMainCourse && selectedTier ? selectedTier : undefined,
                    price: priceToCharge,
                    quantity: 1,
                  },
                ],
              });
              toast.success(
                isUpgrade
                  ? `Upgraded to ${selectedTier?.toUpperCase()} tier! Modules unlocked.`
                  : "Payment successful! Redirecting to your course workspace..."
              );
            } else {
              // The signed webhook will still apply it; tell the user honestly.
              toast.success(
                "Payment received. Access will unlock within a minute; refresh if needed."
              );
            }
            router.push(`/dashboard/learning/${courseId}`);
          });
        },
        onClose: () => {
          toast.error("Payment cancelled");
          setProcessing(false);
        },
      });

      handler.openIframe();
    } catch (err) {
      console.error("Enroll button error:", err);
      toast.error("Something went wrong. Please try again.");
      setProcessing(false);
    }
  }

  const buttonText =
    label ||
    (isFree
      ? "Start for free"
      : isUpgrade && selectedTier
      ? `Upgrade to ${selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)}`
      : selectedTier
      ? `Enroll ${selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)} Tier`
      : "Enroll now");

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={processing}
      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#f2b42c] text-xs font-bold text-black hover:bg-[#e0a51a] transition cursor-pointer disabled:opacity-60 border-0"
    >
      {processing ? "Opening checkout..." : buttonText}
    </button>
  );
}