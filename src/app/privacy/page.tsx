import type { Metadata } from "next";
import Link from "next/link";
import { publicPageMeta } from "@/lib/seo";
import { COMPANY } from "@/lib/policies";
import PolicyLayout, { Placeholder, type PolicySection } from "@/components/legal/PolicyLayout";

export const metadata: Metadata = publicPageMeta({
  title: "Privacy Policy | DGG Academy, D-Global Growthfield",
  description:
    "How D-Global Growthfield Limited and DGG Academy collect, use, share and protect personal data, including children's data, under the Nigeria Data Protection Act 2023.",
  path: "/privacy",
});

const sections: PolicySection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          This policy explains how <strong>{COMPANY.name}</strong> ({COMPANY.rc}), trading as DGG Academy
          (&ldquo;DGG&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), handles personal data when you use
          learning.dglobalgrowthfield.com and our related services. We are the <strong>data controller</strong> for
          this data under the Nigeria Data Protection Act 2023 (&ldquo;NDPA&rdquo;).
        </p>
        <ul>
          <li>Abeokuta office: {COMPANY.abeokuta}</li>
          <li>Lagos office: {COMPANY.lagos}</li>
          <li>Email: {COMPANY.email}</li>
          <li>Phone: {COMPANY.phone}</li>
        </ul>
      </>
    ),
  },
  {
    id: "data-we-collect",
    title: "Personal data we collect",
    body: (
      <table>
        <thead>
          <tr><th>Type</th><th>Examples</th></tr>
        </thead>
        <tbody>
          <tr><td>Account details</td><td>Name, email address, phone or WhatsApp number, password (stored only in encrypted form), role, school or institution, education level, how you heard about us.</td></tr>
          <tr><td>Learner progress</td><td>Courses enrolled, lessons read, module progress, attendance, schedules.</td></tr>
          <tr><td>Assessment results</td><td>Quiz answers and scores, assignment submissions, tutor feedback and grades.</td></tr>
          <tr><td>Certificates</td><td>Certificate number, name on the certificate, track, completion date and scores.</td></tr>
          <tr><td>Payment records</td><td>Amount, date, course or package bought and the payment reference. Card details are handled by our payment processor; we never see or store full card numbers.</td></tr>
          <tr><td>Device and usage data</td><td>Pages visited, browser and device type, approximate location from IP address, and cookies (see section 4).</td></tr>
          <tr><td>Teen Programme (ages 7–17)</td><td>The child&apos;s name, date of birth, gender (optional), school (optional), state, interests or track, username and PIN (stored only in encrypted form), and the parent or guardian&apos;s name, email, phone number and consent records.</td></tr>
          <tr><td>Messages and reports</td><td>Messages sent in class channels and safeguarding concerns you report to us.</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "why-and-lawful-basis",
    title: "Why we use your data and our lawful basis",
    body: (
      <table>
        <thead>
          <tr><th>Purpose</th><th>Lawful basis (NDPA section 25)</th></tr>
        </thead>
        <tbody>
          <tr><td>Creating and running your account, giving access to courses, tracking progress and issuing certificates</td><td>Performance of a contract with you</td></tr>
          <tr><td>Taking payments and keeping financial records</td><td>Contract, and legal obligation (tax and accounting law)</td></tr>
          <tr><td>Approving accounts, preventing fraud and keeping the platform secure</td><td>Legitimate interests</td></tr>
          <tr><td>Public certificate verification, so employers can confirm a certificate is genuine</td><td>Contract and legitimate interests</td></tr>
          <tr><td>Analytics cookies to understand how the site is used</td><td>Consent (you can refuse or withdraw at any time)</td></tr>
          <tr><td>Children&apos;s learning data, live classes, class recording and publicity</td><td>Consent given by the parent or guardian, recorded separately for each purpose</td></tr>
          <tr><td>Safeguarding children and responding to concerns</td><td>Legitimate interests and, where it applies, vital interests or legal obligation</td></tr>
          <tr><td>Service emails (account, approval, reminders)</td><td>Contract and legitimate interests</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          <strong>Essential cookies</strong> keep you signed in and keep the site secure. They are always on because the
          site cannot work without them.
        </p>
        <p>
          <strong>Analytics cookies</strong> (Google Analytics) are only used if you click &ldquo;Accept&rdquo; on our
          cookie banner. They help us understand which pages are useful. We do not send your name, email or other
          personal details to Google Analytics, and we do not use advertising cookies. You can change your choice at
          any time with the &ldquo;Cookie settings&rdquo; link in the footer.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    body: (
      <>
        <p>We do not sell personal data. We share it only with service providers who process it for us under contract:</p>
        <ul>
          <li>Payment processing: Paystack</li>
          <li>Database and file hosting: Supabase</li>
          <li>Website hosting: Vercel</li>
          <li>Email delivery: Resend</li>
          <li>Sign-in with Google and, with your consent, Google Analytics: Google</li>
          <li><Placeholder>ANY OTHER PROVIDERS, e.g. video or live-class platform</Placeholder></li>
        </ul>
        <p>
          Your name, track and certificate details are shown on our public certificate verification page when someone
          searches for your certificate number. We may also share data where the law requires it, or to protect a
          child or another person from harm.
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Transfers outside Nigeria",
    body: (
      <p>
        Some of our providers store or process data outside Nigeria. When this happens we rely on the safeguards allowed
        by NDPA sections 41–43: <Placeholder>SAFEGUARD USED, e.g. standard contractual clauses / adequacy decision</Placeholder>.
        Data is encrypted in transit and access is limited to what each provider needs.
        Our database and file storage are hosted by Supabase in the European Union (Ireland). The website&apos;s
        servers run on Vercel in the United States, and pages are delivered through Vercel&apos;s global network.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: (
      <table>
        <thead>
          <tr><th>Data</th><th>Kept for</th></tr>
        </thead>
        <tbody>
          <tr><td>Account and profile details</td><td>While your account is open, then <Placeholder>X MONTHS</Placeholder></td></tr>
          <tr><td>Progress and assessment results</td><td><Placeholder>X YEARS</Placeholder> after the course ends</td></tr>
          <tr><td>Certificates and verification records</td><td><Placeholder>X YEARS / PERMANENTLY</Placeholder>, so certificates can still be verified</td></tr>
          <tr><td>Payment records</td><td><Placeholder>X YEARS</Placeholder>, as required by tax and accounting law</td></tr>
          <tr><td>Children&apos;s profiles</td><td>Until the parent deletes the profile or the child turns 18, then deleted or anonymised within 30 days</td></tr>
          <tr><td>Safeguarding records</td><td><Placeholder>X YEARS</Placeholder></td></tr>
          <tr><td>Analytics data</td><td><Placeholder>X MONTHS</Placeholder> (Google Analytics retention setting)</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "security",
    title: "How we protect data",
    body: (
      <ul>
        <li>Encrypted connections (HTTPS) for all traffic.</li>
        <li>Passwords and PINs are stored only in hashed form.</li>
        <li>Database rules that limit each person to the data their role needs; for example, tutors never see a child&apos;s date of birth or a parent&apos;s contact details unless an admin allows it.</li>
        <li>Admin approval of new accounts, and optional two-factor sign-in with an authenticator app.</li>
        <li>Records of who viewed or changed children&apos;s data.</li>
      </ul>
    ),
  },
  {
    id: "children",
    title: "Children's data",
    body: (
      <>
        <p>
          Anyone under 18 can only use DGG Academy through our Teen Programme (ages 7–17), set up and managed by a parent
          or guardian. The parent is the account holder and gives verifiable consent before we process the child&apos;s
          data. Consent for learning, live classes, class recording and publicity is recorded separately, and the
          optional consents can be withdrawn at any time from the parent&apos;s page.
        </p>
        <ul>
          <li>We collect only what is needed to teach the child safely.</li>
          <li>A child&apos;s date of birth is visible only to the parent and our admins; others see an age band.</li>
          <li>Children under 13 do not need an email address, and their classes are not recorded unless the parent opts in.</li>
          <li>Children cannot change their own date of birth, consents or payment details, and cannot make payments.</li>
        </ul>
        <p>
          See our <Link href="/safeguarding" className="font-semibold text-[#512D7C] underline">Child Safeguarding Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the NDPA you have the right to:</p>
        <ul>
          <li>access the personal data we hold about you;</li>
          <li>have inaccurate data corrected;</li>
          <li>have your data deleted;</li>
          <li>object to or restrict how we use it;</li>
          <li>withdraw consent at any time (this does not affect what we did before you withdrew);</li>
          <li>receive your data in a common, machine-readable format (data portability);</li>
          <li>complain to the Nigeria Data Protection Commission (NDPC).</li>
        </ul>
        <p>Parents and guardians can use these rights on behalf of their child.</p>
      </>
    ),
  },
  {
    id: "requests",
    title: "How to make a request",
    body: (
      <p>
        Email <strong>{COMPANY.email}</strong> with &ldquo;Data request&rdquo; in the subject. Parents can also request a
        download or deletion of their child&apos;s data from the &ldquo;My Children&rdquo; page. We may ask you to
        confirm your identity, and we will respond within 30 days.
      </p>
    ),
  },
  {
    id: "breaches",
    title: "Data breaches",
    body: (
      <p>
        If a breach is likely to put people&apos;s rights at risk, we will notify the Nigeria Data Protection Commission
        within 72 hours of becoming aware of it, and we will tell affected people without undue delay when the risk is
        high, explaining what happened and what they can do.
      </p>
    ),
  },
  {
    id: "updates",
    title: "Changes to this policy",
    body: (
      <p>
        We will post any changes on this page with a new version number and date. If a change materially affects how we
        use your data, we will tell you by email or in the app and, where needed, ask for your agreement again.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and Data Protection Officer",
    body: (
      <ul>
        <li>Data Protection Officer: <Placeholder>DPO NAME</Placeholder>, <Placeholder>DPO EMAIL</Placeholder></li>
        <li>General enquiries: {COMPANY.email}, {COMPANY.phone}</li>
      </ul>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <PolicyLayout
      slug="privacy"
      badge="Nigeria Data Protection Act 2023"
      intro={<p>How we collect, use, share and protect your personal data, and the rights you have over it.</p>}
      sections={sections}
    />
  );
}
