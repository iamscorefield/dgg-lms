import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Teen sign in | DGG Academy", robots: NOINDEX };

export default function TeenLoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
