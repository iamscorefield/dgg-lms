"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, getConsent, loadGa, track, trackPageView } from "@/lib/analytics";

const PENDING_PATHS = ["/pending-approval", "/dashboard/student/pending"];

// Sends a page_view on first load and on every client-side route change.
// Nothing is sent until the visitor accepts analytics cookies.
export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (getConsent() !== "granted") return;
    loadGa();
    // Let Next.js update <title> for the new route first.
    const t = window.setTimeout(() => {
      trackPageView();
      if (PENDING_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
        track("pending_approval_view");
      }
    }, 150);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Visitor clicks Accept on this page: count the page they are on.
  useEffect(() => {
    const onConsent = (e: Event) => {
      if ((e as CustomEvent).detail === "granted") trackPageView();
    };
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  return null;
}
