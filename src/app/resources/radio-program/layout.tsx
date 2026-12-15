import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";

// SEO metadata for this public page (the page itself is a client component).
export const metadata: Metadata = publicPageMeta({
  title: "Free Tech Career Radio Programme in Nigeria | DGG Academy",
  description:
    "The Digital Growth Hour: DGG Academy's free weekly radio programme on Top Radio 90.9 FM Lagos and Sweet FM 107.1 Abeokuta, also streamed live online.",
  path: "/resources/radio-program",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
