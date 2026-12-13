import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Free Tech Career Radio Programme in Nigeria | DGG Academy",
  description:
    "Listen free to the DGG Academy radio programme: tech conversations, practical growth insights and digital career roadmaps for young people in Nigeria.",
  path: "/resources/radio-program",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
