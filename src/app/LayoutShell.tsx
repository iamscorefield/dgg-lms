"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import TopHeader from "@/components/TopHeader";
import LmsPopup from "@/components/LmsPopup";
import { Toaster } from "react-hot-toast";
import Script from "next/script";

function LayoutShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isEmbedded =
    searchParams.get("embed") === "1" || searchParams.get("modal") === "1";

  // Routes or embedded views where header/nav/footer should be hidden
  const hideChrome =
    isEmbedded ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/tutor") ||
    pathname.startsWith("/pending-approval");

  return (
    <div className="bg-white min-h-screen max-w-full overflow-x-hidden flex flex-col">
      {!hideChrome && (
        <>
          {/* Top header bar */}
          <TopHeader />

          {/* Main navbar below top header */}
          <NavBar />
        </>
      )}

      {/* Push page content below fixed header + navbar on site pages */}
      <main
        className={
          hideChrome
            ? "flex-grow max-w-full"
            : "flex-grow max-w-full pt-8 sm:pt-10"
        }
      >
        {children}
      </main>

      {!hideChrome && <Footer />}

      {!isEmbedded && (
        <>
          <LmsPopup isFreeUser={true} />
          <Toaster position="top-center" />
          <Script
            src="https://js.paystack.co/v2/inline.js"
            strategy="afterInteractive"
          />
        </>
      )}
    </div>
  );
}

export function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white">{children}</div>}>
      <LayoutShellInner>{children}</LayoutShellInner>
    </Suspense>
  );
}