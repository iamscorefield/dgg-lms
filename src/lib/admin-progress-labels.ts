// Package names for the admin Learning Progress page (shared by server and client).
export type PackageKey = "free" | "prep" | "business" | "main" | "teen_free" | "teen_prep" | "teen_main";

export const PACKAGE_LABEL: Record<PackageKey, string> = {
  free: "Free courses",
  prep: "Prep package",
  business: "Business package",
  main: "Advanced career tracks",
  teen_free: "Teen · Free",
  teen_prep: "Teen · Prep",
  teen_main: "Teen · Main",
};
