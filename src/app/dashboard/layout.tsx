import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";
import DashboardHeader from "@/components/DashboardHeader";

// Private / account pages: keep them out of search results.
export const metadata: Metadata = { robots: NOINDEX };

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
    <>
      <DashboardHeader />
      {children}
    </>
  );
}
