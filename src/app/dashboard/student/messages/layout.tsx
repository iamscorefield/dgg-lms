// Messages is shared by students, teens and parents. Parents must have typed their
// parent PIN recently (same rule as My Children), so a child on a shared device
// can't read the parent's mail.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentCaller, isParentUnlocked } from "@/lib/family";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Messages | DGG Academy" } };

export default async function MessagesLayout({ children }: { children: React.ReactNode }) {
  const caller = await currentCaller();
  if (caller?.role === "parent" && !(await isParentUnlocked(caller.id))) redirect("/family");
  return children;
}
