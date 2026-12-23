import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Verify a DGG Academy Certificate | Credential Check",
  description:
    "Check that a DGG Academy certificate is genuine. Enter the certificate serial number to confirm the graduate's record in our public certificate records.",
  path: "/resources/certificate-verification",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
