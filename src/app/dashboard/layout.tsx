import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo";
import DashboardHeader from "@/components/DashboardHeader";

// Private / account pages: keep them out of search results.
// Each section sets its own full tab title ("Study Planner | DGG Academy") in a small layout.
export const metadata: Metadata = {
  robots: NOINDEX,
  title: "Dashboard | DGG Academy",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
    <>
      <DashboardHeader />
      {children}
    </>
  );
}
