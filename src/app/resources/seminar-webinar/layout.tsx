import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Free Tech Seminars & Webinars | DGG Academy",
  description:
    "Free DGG Academy seminars and webinars on digital skills, tech careers and growing a business. See upcoming sessions and ask to be notified.",
  path: "/resources/seminar-webinar",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
