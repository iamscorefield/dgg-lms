import DashboardHeader from "@/components/DashboardHeader";

// Parent dashboard: same top bar as the other dashboards.
export default function ChildrenLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DashboardHeader />
      {children}
    </>
  );
}
