import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

// Family (Teen Programme) pages are private: keep them out of search results.
export const metadata: Metadata = { title: "Who's learning? | DGG Academy", robots: NOINDEX };

export default function FamilyLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f8f5fc]">{children}</div>;
}
