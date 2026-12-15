// /family — "Who's learning?" profile picker for a Teen Programme family.
// Shown to the signed-in parent, or on a device where the parent has signed
// in before (signed cookie), e.g. after a child taps "Switch profile".
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase-admin";
import { currentCaller, familyParentId } from "@/lib/family";
import FamilyPicker from "./FamilyPicker";

export const dynamic = "force-dynamic";

export default async function FamilyPage() {
  const caller = await currentCaller();
  const parentId = caller?.role === "parent" ? caller.id : await familyParentId();

  if (!parentId) {
    if (!caller) redirect("/login");
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#512d7c]">Profile switching isn&apos;t set up here</h1>
        <p className="text-gray-700">
          A parent needs to sign in on this device once. After that, everyone in the family can switch
          profiles with their PIN.
        </p>
        <Link href="/dashboard" className="inline-block px-5 py-3 rounded-full bg-[#f2b42c] font-bold text-black">
          Back to my dashboard
        </Link>
      </div>
    );
  }

  const db = createAdminClient();
  const [{ data: kids }, { data: settings }, { data: parent }] = await Promise.all([
    db
      .from("teen_profiles")
      .select("user_id, first_name, avatar, status")
      .eq("parent_id", parentId)
      .neq("status", "removed")
      .order("created_at"),
    db.from("parent_settings").select("pin_hash").eq("user_id", parentId).maybeSingle(),
    db.from("profiles").select("full_name").eq("id", parentId).maybeSingle(),
  ]);

  return (
    <FamilyPicker
      kids={(kids ?? []).map((k) => ({ id: k.user_id, name: k.first_name, avatar: k.avatar, status: k.status }))}
      parentName={(parent?.full_name ?? "Parent").split(" ")[0]}
      hasParentPin={!!settings?.pin_hash}
      parentSignedIn={caller?.id === parentId}
      currentId={caller?.id ?? null}
    />
  );
}
