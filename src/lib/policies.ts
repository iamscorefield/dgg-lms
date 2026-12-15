// src/lib/policies.ts
// Single source of truth for policy versions. When a policy's text changes in
// a way users must re-accept, bump its version and lastUpdated here; the
// signup checkboxes and policy_acceptances rows record the version accepted.

export type PolicySlug = "privacy" | "terms" | "refund" | "safeguarding";

export const POLICIES: Record<
  PolicySlug,
  { title: string; path: string; version: string; lastUpdated: string }
> = {
  privacy: { title: "Privacy Policy", path: "/privacy", version: "2.1", lastUpdated: "15 December 2026" },
  terms: { title: "Terms of Use", path: "/terms", version: "2.1", lastUpdated: "15 December 2026" },
  refund: { title: "Refund Policy", path: "/refund-policy", version: "1.1", lastUpdated: "15 December 2026" },
  safeguarding: { title: "Child Safeguarding Policy", path: "/safeguarding", version: "1.1", lastUpdated: "15 December 2026" },
};

export const COMPANY = {
  name: "D-Global Growthfield Limited",
  rc: "RC 1695495",
  email: "contact@dglobalgrowthfield.com",
  phone: "+234 912 492 3196",
  abeokuta: "Office 5, Silver Cross Plaza, M.K.O. Abiola Way, Leme, Abẹòkúta, Ogun State",
  lagos: "17, Karimu Street, Off Fred Omojole Crescent, Soluyi, Gbagada, Lagos",
  nexusHub: "https://nexushub.dglobalgrowthfield.com",
};

/** Accepted-version map stored with a sign-up, e.g. { terms: "2.0", privacy: "2.0" }. */
export function acceptedVersions(slugs: PolicySlug[]): Record<string, string> {
  return Object.fromEntries(slugs.map((s) => [s, POLICIES[s].version]));
}
