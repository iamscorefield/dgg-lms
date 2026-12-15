import type { Metadata } from "next";
import Link from "next/link";
import { publicPageMeta } from "@/lib/seo";
import { COMPANY } from "@/lib/policies";
import PolicyLayout, { Placeholder, type PolicySection } from "@/components/legal/PolicyLayout";

export const metadata: Metadata = publicPageMeta({
  title: "Terms of Use | DGG Academy, D-Global Growthfield",
  description:
    "The terms for using DGG Academy: accounts and eligibility, conduct, course access, certificates, DGG NexusHub, payments, intellectual property and Nigerian law.",
  path: "/terms",
});

const link = "font-semibold text-[#512D7C] underline";

const sections: PolicySection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        These Terms of Use are an agreement between you and <strong>{COMPANY.name}</strong> ({COMPANY.rc}),
        trading as DGG Academy (&ldquo;DGG&rdquo;, &ldquo;we&rdquo;). They apply when you use
        learning.dglobalgrowthfield.com and our related services. By creating an account you agree to these terms, our{" "}
        <Link href="/privacy" className={link}>Privacy Policy</Link>, our{" "}
        <Link href="/refund-policy" className={link}>Refund Policy</Link> and, for the Teen Programme, our{" "}
        <Link href="/safeguarding" className={link}>Child Safeguarding Policy</Link>.
      </p>
    ),
  },
  {
    id: "accounts",
    title: "Accounts and eligibility",
    body: (
      <ul>
        <li>Adults aged 18 or over register themselves as students or apply as tutors.</li>
        <li>
          Children aged 7–17 can only join through the Teen Programme. A parent or guardian creates the account, adds the
          child&apos;s profile, gives the required consents and makes all payments.
        </li>
        <li>New accounts and child profiles are reviewed and approved by DGG before they can access courses.</li>
        <li>Give accurate details and keep your password and PINs private. You are responsible for activity on your account.</li>
        <li>Parents are responsible for supervising their child&apos;s use of the platform.</li>
      </ul>
    ),
  },
  {
    id: "conduct",
    title: "Acceptable use and code of conduct",
    body: (
      <>
        <p>You must not:</p>
        <ul>
          <li>harass, bully, threaten or discriminate against anyone;</li>
          <li>share another person&apos;s personal details or contact a child outside approved class channels;</li>
          <li>post illegal, sexual, violent or hateful content, or spam;</li>
          <li>cheat on assessments, share answers or submit work that is not your own;</li>
          <li>share your login, resell access, or copy and redistribute course content;</li>
          <li>attempt to break, overload or bypass the security of the platform.</li>
        </ul>
        <p>Breaking these rules may lead to suspension or removal (see section 9).</p>
      </>
    ),
  },
  {
    id: "course-access",
    title: "Course access",
    body: (
      <ul>
        <li>Free courses are available to approved learners at no cost.</li>
        <li>Prep and Business packages give access to all courses in that package after a one-time payment.</li>
        <li>Advanced courses are sold by tier: Basic (modules 1–2), Standard (modules 1–4) or Advance (all 7 modules). You can upgrade to a higher tier later by paying only the difference between your current tier and the new one.</li>
        <li>Modules unlock in order as you complete lessons and quizzes.</li>
        <li>Access lasts for <Placeholder>ACCESS PERIOD, e.g. 12 months / lifetime</Placeholder>. We may update course content to keep it current.</li>
      </ul>
    ),
  },
  {
    id: "certificates",
    title: "Certificates and public verification",
    body: (
      <>
        <p>
          Certificates are earned by competence, not enrolment. To receive one you must complete the required modules,
          score at least 75% across LMS assessments, keep at least 80% attendance in live cohorts, and pass your capstone
          project where the course has one.
        </p>
        <p>
          Every certificate has a unique number. Anyone can check it on our{" "}
          <Link href="/resources/certificate-verification" className={link}>public certificate verification page</Link>,
          which shows the holder&apos;s name, track and completion details. We may cancel a certificate obtained by
          cheating or false information.
        </p>
      </>
    ),
  },
  {
    id: "nexushub",
    title: "DGG NexusHub",
    body: (
      <>
        <p>
          DGG NexusHub (
          <a href={COMPANY.nexusHub} className={link} target="_blank" rel="noopener">nexushub.dglobalgrowthfield.com</a>
          ) connects vetted graduates with clients and employers. To join you must have completed a DGG internship or
          volunteer programme and scored 80% or above.
        </p>
        <p>
          Placements arranged through NexusHub carry a 10% placement facilitation fee, as set out in the NexusHub
          agreement. <Placeholder>CONFIRM FEE AND WHO PAYS IT</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <ul>
        <li>Course materials, videos, quizzes, the DGG name and logo belong to DGG or our licensors. You may use them only for your own learning.</li>
        <li>You keep ownership of the work you create, such as projects and portfolios. You allow us to use it to assess you and to run the course.</li>
        <li>We will only use a learner&apos;s (or a child&apos;s) work or photos in publicity with permission; for children this needs the parent&apos;s separate consent.</li>
      </ul>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <ul>
        <li>Prices are shown in Nigerian naira (₦) and are paid online through our payment processor (Paystack).</li>
        <li>Access is given once the payment is confirmed.</li>
        <li>For the Teen Programme, only the parent or guardian can pay. A child on a Main track can move up a level (Basic, Standard or Advance) by paying the difference between the two levels.</li>
        <li>Upgrades never lower your tier or level, and the earlier payment counts towards the new one.</li>
        <li>Refunds are covered by our <Link href="/refund-policy" className={link}>Refund Policy</Link>.</li>
      </ul>
    ),
  },
  {
    id: "suspension",
    title: "Suspension and termination",
    body: (
      <p>
        We may suspend or close an account that breaks these terms, puts others (especially children) at risk, or is
        used for fraud. Where it is safe to do so, we will tell you why and give you a chance to respond. You can close
        your account at any time by contacting us; parents can remove a child&apos;s profile from their page.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <p>
        We work hard to keep the platform available and accurate but cannot promise it will always be uninterrupted or
        error-free, and we do not guarantee any job, income or placement. To the extent the law allows, our total
        liability to you is limited to the amount you paid us in the <Placeholder>X MONTHS</Placeholder> before the
        claim. Nothing in these terms limits liability that cannot be limited under Nigerian law.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and disputes",
    body: (
      <p>
        These terms are governed by the laws of the Federal Republic of Nigeria. We will first try to settle any
        dispute informally. Disputes that cannot be settled will be referred to arbitration in Lagos State under the
        Arbitration and Mediation Act 2023.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We will post changes on this page with a new version number and date. If a change is significant we will tell
        you and ask you to accept the new terms before you continue.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        {COMPANY.name}, {COMPANY.lagos} and {COMPANY.abeokuta}. Email {COMPANY.email}, phone {COMPANY.phone}.
      </p>
    ),
  },
];

type Props = { searchParams?: Promise<{ embed?: string }> };

export default async function TermsPage({ searchParams }: Props) {
  const params = searchParams ? await searchParams : undefined;
  return (
    <PolicyLayout
      slug="terms"
      badge="Terms of Use"
      intro={<p>The rules for using DGG Academy, for learners, parents, tutors and visitors.</p>}
      sections={sections}
      embedded={params?.embed === "1"}
    />
  );
}
