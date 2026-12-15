import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "How to Use the DGG Academy LMS: Step-by-Step Guide",
  description:
    "Step-by-step guide to the DGG Academy learning platform: signing up, choosing courses, paying with Paystack, lessons and quizzes, progress and certificates.",
  path: "/resources/lms-guide",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
