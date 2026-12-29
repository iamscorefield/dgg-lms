import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

// Private / account pages: keep them out of search results.
export const metadata: Metadata = {
  robots: NOINDEX,
  title: { absolute: "Tutor Application Review | DGG Academy" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
