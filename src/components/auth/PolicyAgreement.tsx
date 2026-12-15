"use client";

import Link from "next/link";
import { POLICIES, type PolicySlug } from "@/lib/policies";

/** localStorage key holding the versions agreed to before a Google sign-up. */
export const PENDING_POLICY_KEY = "dgg_policy_accept";

// "I agree" checkbox for sign-up forms. The versions agreed to are saved with
// the account (policy_acceptances table) so we can prove what was accepted.
export default function PolicyAgreement({
  id,
  checked,
  onChange,
  policies = ["terms", "privacy"],
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  policies?: PolicySlug[];
}) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 text-sm text-gray-800 cursor-pointer">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-[#512d7c] cursor-pointer"
      />
      <span>
        I have read and agree to the{" "}
        {policies.map((slug, i) => (
          <span key={slug}>
            {i > 0 && (i === policies.length - 1 ? " and " : ", ")}
            <Link
              href={POLICIES[slug].path}
              target="_blank"
              className="font-semibold text-[#512d7c] underline"
            >
              {POLICIES[slug].title}
            </Link>
          </span>
        ))}
        .
      </span>
    </label>
  );
}
