import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Free Tech Seminars & Webinars On Demand | DGG Academy",
  description:
    "Watch recorded DGG Academy seminars and webinars on demand: growth models, software architecture walkthroughs and global tech operations, all online.",
  path: "/resources/seminar-webinar",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
