import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Request 1-to-1 Tech Mentorship in Nigeria | DGG Academy",
  description:
    "Book a private 1-to-1 mentorship session with a DGG Academy facilitator. Get personal guidance, custom pacing and direct feedback on your career goals.",
  path: "/mentorship-request",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
