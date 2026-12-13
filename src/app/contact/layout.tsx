import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Contact DGG Academy | Courses, Partnerships & Hiring",
  description:
    "Contact DGG Academy and D-Global Growthfield about course enquiries, enterprise staff training, partnerships or hiring vetted tech talent in Nigeria.",
  path: "/contact",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
