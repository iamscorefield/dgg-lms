import type { Metadata } from "next";
import Link from "next/link";
import { publicPageMeta } from "@/lib/seo";
import { COMPANY } from "@/lib/policies";
import PolicyLayout, { Placeholder, type PolicySection } from "@/components/legal/PolicyLayout";

export const metadata: Metadata = publicPageMeta({
  title: "Refund Policy | DGG Academy, D-Global Growthfield",
  description:
    "DGG Academy's refund policy: fees are non-refundable once access is given, with any exceptions, sponsored places and how to contact us explained here.",
  path: "/refund-policy",
});

const sections: PolicySection[] = [
  {
    id: "rule",
    title: "Our rule",
    body: (
      <>
        <p>
          <strong>All fees are non-refundable once course access or live-session links have been issued.</strong> When
          you enrol, we immediately give you the course materials and reserve tutor and class capacity for you.
        </p>
        <p>
          This applies to Advanced course tiers, Prep and Business packages, Teen Programme fees and upgrades.
        </p>
      </>
    ),
  },
  {
    id: "upgrades",
    title: "Upgrades: you only pay the difference",
    body: (
      <>
        <p>
          When you move up a tier on an Advanced course (Basic, Standard, Advance), or a parent moves a child up a level
          on a Teen Programme Main track, you pay only the <strong>difference</strong> between your current tier and the
          new one. Your earlier payment counts towards the new tier.
        </p>
        <ul>
          <li>Example: Basic ₦70,000 to Standard ₦110,000 costs ₦40,000.</li>
          <li>
            Upgrade payments follow the rule above: they are non-refundable once the new tier&apos;s access has been
            given.
          </li>
          <li>Moving down a tier is not possible, and is not a reason for a refund.</li>
          <li>
            <Placeholder>
              PROPOSED, CONFIRM: if you were charged the full new-tier price instead of the difference, the extra amount
              is refunded as a duplicate payment
            </Placeholder>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "exceptions",
    title: "Exceptions",
    body: (
      <>
        <p>The only exceptions to the rule above are:</p>
        <ul>
          <li>
            <strong>Duplicate payments.</strong> If you are accidentally charged twice for the same item, the extra charge
            is refunded once our finance team has verified it, normally within 3–5 working days.
          </li>
          <li><Placeholder>PROPOSED EXCEPTION, CONFIRM: charged but never given access because of a fault on our side</Placeholder></li>
          <li><Placeholder>PROPOSED EXCEPTION, CONFIRM: DGG cancels a course or cohort and cannot offer an equivalent place</Placeholder></li>
          <li><Placeholder>ANY OTHER EXCEPTION</Placeholder></li>
        </ul>
        <p>
          Eligibility window: <Placeholder>REFUND WINDOW: X DAYS</Placeholder> from payment. Course completed:{" "}
          <Placeholder>MAXIMUM % OF COURSE COMPLETED: X%</Placeholder>.
        </p>
      </>
    ),
  },
  {
    id: "deferral",
    title: "Deferral instead of refund",
    body: (
      <p>
        If you face a verified emergency (for example serious illness or bereavement), we may move you to a later cohort
        once, at no extra cost. Contact us with supporting details.
      </p>
    ),
  },
  {
    id: "non-refundable",
    title: "Never refundable",
    body: (
      <ul>
        <li>Free courses (no payment is taken).</li>
        <li><Placeholder>PROPOSED, CONFIRM: payment processor charges</Placeholder></li>
        <li><Placeholder>OTHER NON-REFUNDABLE ITEMS</Placeholder></li>
      </ul>
    ),
  },
  {
    id: "sponsored",
    title: "Sponsored and scholarship places",
    body: (
      <p>
        Places paid for by a sponsor, employer or scholarship cannot be refunded to the learner. Any refund under the
        exceptions above is paid to the sponsor. <Placeholder>CONFIRM SPONSOR REFUND RULE</Placeholder>
      </p>
    ),
  },
  {
    id: "how-to-request",
    title: "How to ask about a refund",
    body: (
      <p>
        Email <strong>{COMPANY.email}</strong> with your name, the course, the payment date and the Paystack payment
        reference, and explain why you are asking. For the Teen Programme, the parent or guardian who paid must make the
        request.
      </p>
    ),
  },
  {
    id: "processing",
    title: "Processing time and method",
    body: (
      <p>
        We reply within <Placeholder>X WORKING DAYS</Placeholder>. Approved refunds are paid back to the original payment
        method through Paystack <Placeholder>OR OTHER METHOD</Placeholder> within{" "}
        <Placeholder>X WORKING DAYS</Placeholder>. Your bank may take longer to show the money.
      </p>
    ),
  },
  {
    id: "related",
    title: "Related policies",
    body: (
      <p>
        See our <Link href="/terms" className="font-semibold text-[#512D7C] underline">Terms of Use</Link> for payment
        and account rules.
      </p>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      slug="refund"
      badge="Fees & refunds"
      intro={<p>When fees can and cannot be refunded, and how to contact us about a payment.</p>}
      sections={sections}
    />
  );
}
