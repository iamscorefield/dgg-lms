import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Frequently Asked Questions: Courses & Fees | DGG Academy",
  description:
    "Answers to common questions about DGG Academy: courses, fees, Prep and Business packages, payments, certificates and how the learning platform works.",
  path: "/resources/faq",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
