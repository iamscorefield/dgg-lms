"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import TopHeader from "@/components/TopHeader";
import LmsPopup from "@/components/LmsPopup";
import { Toaster } from "react-hot-toast";
import Script from "next/script";
import AnalyticsTracker from "@/components/analytics/AnalyticsTracker";
import CookieBanner from "@/components/analytics/CookieBanner";

// The page itself is rendered exactly once, outside any Suspense boundary, so
// the server HTML holds a single copy of it (it used to be sent twice: once
// as a loading fallback and once as the real content).
//
// Embedded views (?embed=1 or ?modal=1, e.g. /terms inside the pending page
// modal) hide the site chrome. A tiny script in the root layout marks <html>
// with data-embed before first paint, and globals.css hides .site-chrome and
// the top padding, so there is no flash and no extra render.

function EmbedAwareExtras() {
  const searchParams = useSearchParams();
  const isEmbedded =
    searchParams.get("embed") === "1" || searchParams.get("modal") === "1";
  if (isEmbedded) return null;

  return (
    <>
      {/* GA4 (only after cookie consent) */}
      <AnalyticsTracker />
      <CookieBanner />
      <LmsPopup isFreeUser={true} />
      <Toaster position="top-center" />
      <Script
        src="https://js.paystack.co/v2/inline.js"
        strategy="afterInteractive"
      />
    </>
  );
}

export function LayoutShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

  // Dark mode only applies on dashboards; public pages always stay light.
  useEffect(() => {
    let want = false;
    try {
      want = localStorage.getItem("dgg-theme") === "dark" && /^\/(dashboard|family)/.test(pathname ?? "");
    } catch {
      /* storage blocked: stay light */
    }
    document.documentElement.classList.toggle("dark", want);
  }, [pathname]);

  // Routes where header/nav/footer should be hidden
  const hideChrome =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/tutor") ||
    pathname.startsWith("/pending-approval") ||
    pathname.startsWith("/family");

  return (
    <div className="bg-white min-h-screen max-w-full overflow-x-hidden flex flex-col">
      {!hideChrome && (
        <div className="site-chrome">
          {/* Top header bar */}
          <TopHeader />

          {/* Main navbar below top header */}
          <NavBar />
        </div>
      )}

      {/* Push page content below fixed header + navbar on site pages */}
      <main
        className={
          hideChrome
            ? "flex-grow max-w-full"
            : "site-main flex-grow max-w-full pt-8 sm:pt-10"
        }
      >
        {children}
      </main>

      {!hideChrome && (
        <div className="site-chrome">
          <Footer />
        </div>
      )}

      <Suspense fallback={null}>
        <EmbedAwareExtras />
      </Suspense>
    </div>
  );
}
