"use client";

import { useEffect, useState } from "react";
import { useHasMounted } from "@/lib/use-has-mounted";
import Link from "next/link";
import { GA_ID, OPEN_SETTINGS_EVENT, getConsent, setConsent } from "@/lib/analytics";

// Analytics consent banner (NDPA): shown until the visitor chooses, and again
// from the footer's "Cookie settings" link.
export default function CookieBanner() {
  const mounted = useHasMounted();
  // null = follow the saved choice; true/false = opened/closed by the visitor.
  const [override, setOverride] = useState<boolean | null>(null);

  useEffect(() => {
    const reopen = () => setOverride(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  const open = mounted && !!GA_ID && (override ?? getConsent() === null);
  if (!open) return null;

  const choose = (choice: "granted" | "denied") => {
    setConsent(choice);
    setOverride(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[10001] p-3 sm:p-4"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-700">
          We use analytics cookies to understand how visitors use our site and improve it.{" "}
          <Link href="/privacy" className="font-semibold text-[#55288F] underline underline-offset-2">
            Privacy policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="rounded-xl border border-[#55288F] bg-white px-5 py-2.5 text-sm font-bold text-[#55288F] hover:bg-[#55288F]/5 cursor-pointer"
          >
            Reject non-essential
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="rounded-xl bg-[#55288F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#45207a] cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
