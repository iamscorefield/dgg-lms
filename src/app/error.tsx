"use client";

// Shown when a page fails to load, instead of a blank "Application error".
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-[70vh] flex items-center justify-center px-6 py-20 bg-[#f8f5fc]">
      <div className="max-w-md text-center space-y-4">
        <p className="text-5xl">😕</p>
        <h1 className="text-2xl font-extrabold text-[#512d7c]">Something went wrong</h1>
        <p className="text-gray-700">
          This page didn&apos;t load properly. Please try again. If it keeps happening, contact us and we&apos;ll help.
        </p>
        {error.digest && <p className="text-xs text-gray-500">Error code: {error.digest}</p>}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="px-5 py-3 rounded-full bg-[#f2b42c] font-bold text-black">
            Try again
          </button>
          <Link href="/" className="px-5 py-3 rounded-full bg-[#512d7c] font-bold text-white">
            Home
          </Link>
          <Link href="/contact" className="px-5 py-3 rounded-full border border-[#512d7c] font-bold text-[#512d7c]">
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
