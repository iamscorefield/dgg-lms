// Browser tab title for this section.
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Courses | DGG Academy" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
