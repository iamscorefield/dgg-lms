// Shown for any page that doesn't exist.
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-6 py-20 bg-[#f8f5fc]">
      <div className="max-w-md text-center space-y-4">
        <p className="text-6xl font-black text-[#f2b42c]">404</p>
        <h1 className="text-2xl font-extrabold text-[#512d7c]">We can&apos;t find that page</h1>
        <p className="text-gray-700">The link may be old or mistyped. Try one of these instead:</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="px-5 py-3 rounded-full bg-[#f2b42c] font-bold text-black">
            Home
          </Link>
          <Link href="/dashboard" className="px-5 py-3 rounded-full bg-[#512d7c] font-bold text-white">
            My dashboard
          </Link>
          <Link href="/contact" className="px-5 py-3 rounded-full border border-[#512d7c] font-bold text-[#512d7c]">
            Contact us
          </Link>
        </div>
      </div>
    </main>
  );
}
