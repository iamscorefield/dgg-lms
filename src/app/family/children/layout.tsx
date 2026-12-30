import type { Metadata } from "next";
import DashboardHeader from "@/components/DashboardHeader";

export const metadata: Metadata = { title: { absolute: "Parent Dashboard | DGG Academy" } };

// Parent dashboard: same top bar as the other dashboards.
export default function ChildrenLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DashboardHeader />
      {children}
    </>
  );
}
