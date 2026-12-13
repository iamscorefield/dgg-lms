import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "How to Use the DGG Academy LMS: Step-by-Step Video Guide",
  description:
    "Step-by-step video guides to the DGG Academy learning platform: signing up, your dashboard, enrolling in courses, lessons, quizzes, progress and more.",
  path: "/resources/lms-guide",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
