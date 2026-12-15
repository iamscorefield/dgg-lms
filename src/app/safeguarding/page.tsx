import type { Metadata } from "next";
import Link from "next/link";
import { publicPageMeta } from "@/lib/seo";
import { COMPANY } from "@/lib/policies";
import PolicyLayout, { Placeholder, type PolicySection } from "@/components/legal/PolicyLayout";

export const metadata: Metadata = publicPageMeta({
  title: "Child Safeguarding Policy | DGG Academy Teen Programme",
  description:
    "How DGG Academy keeps learners aged 7–17 safe online: tutor checks, online safety rules, parental consent, and how to report a concern about a child.",
  path: "/safeguarding",
});

const sections: PolicySection[] = [
  {
    id: "commitment",
    title: "Our commitment",
    body: (
      <>
        <p>
          {COMPANY.name} (DGG) is committed to keeping every child safe. This policy covers all learners aged 7–17 in
          the DGG Academy Teen Programme, and everyone who works with them: staff, tutors, volunteers and contractors.
        </p>
        <p>
          The welfare of the child always comes first. Every child has an equal right to protection, whatever their age,
          gender, religion, ethnicity, disability or background.
        </p>
      </>
    ),
  },
  {
    id: "lead",
    title: "Designated Safeguarding Lead",
    body: (
      <>
        <p>Our Designated Safeguarding Lead (DSL) is responsible for this policy and for handling every concern:</p>
        <ul>
          <li>Name: <Placeholder>DSL NAME</Placeholder></li>
          <li>Email: <strong>admin@dglobalgrowthfield.com</strong></li>
          <li>Phone: <Placeholder>DSL PHONE</Placeholder></li>
          <li>Deputy: <Placeholder>DEPUTY DSL NAME / CONTACT</Placeholder></li>
        </ul>
      </>
    ),
  },
  {
    id: "tutors",
    title: "Requirements for tutors and staff",
    body: (
      <>
        <p>Only tutors marked &ldquo;Safeguarding cleared&rdquo; by a DGG admin can be assigned to children. To be cleared, a tutor must:</p>
        <ul>
          <li>complete a recognised child-protection and online-safety training course approved by DGG, and refresh it every 12 months;</li>
          <li>sign and follow our tutor code of conduct;</li>
          <li>pass a background check: a valid government-issued ID, two references (at least one from previous work with children where possible) and a police character certificate from the Nigeria Police Force, renewed every 2 years. Tutors cannot teach Teen Programme learners until this check is recorded, and access stops automatically when it expires.</li>
        </ul>
        <p>Tutors see only the children assigned to them, by first name and age band. They do not see parents&apos; contact details unless an admin allows it.</p>
      </>
    ),
  },
  {
    id: "online-safety",
    title: "Online safety rules",
    body: (
      <ul>
        <li>No private one-to-one messaging between adults and children. Tutors may only message children inside the class channel, which DGG admins can review.</li>
        <li>Live classes take place only on approved platforms: <Placeholder>APPROVED PLATFORMS, e.g. Google Meet</Placeholder>, using links shared through DGG.</li>
        <li>Classes are recorded only if the parent has given consent for recording. For children under 13, recording is off unless the parent opts in.</li>
        <li>Recordings are stored securely, used only for teaching and safeguarding, and deleted after <Placeholder>X DAYS</Placeholder>.</li>
        <li>Nobody may share personal phone numbers, home addresses, emails or social media accounts with a child, or ask a child for theirs.</li>
        <li>Children have no public profile. Other learners see only first names; no last names or contact details are shown.</li>
        <li>Photos or work of a child are used in publicity only with the parent&apos;s separate consent, which is off by default.</li>
      </ul>
    ),
  },
  {
    id: "parents",
    title: "Parental consent and involvement",
    body: (
      <ul>
        <li>A parent or guardian creates the account, adds the child and gives separate, recorded consents for: learning, live online classes, class recording (optional) and publicity (optional).</li>
        <li>Parents can see their child&apos;s progress, attendance, scores, certificates and assigned tutor, and can withdraw optional consents at any time.</li>
        <li>Parents make all payments; children cannot pay or change their date of birth, consents or payment details.</li>
        <li>New child profiles are approved by a DGG admin before the child can access courses.</li>
      </ul>
    ),
  },
  {
    id: "report",
    title: "How to report a concern",
    body: (
      <>
        <p>If you are worried about a child&apos;s safety or about how an adult is behaving, tell us straight away:</p>
        <ul>
          <li>Use the <strong>&ldquo;Report a concern&rdquo;</strong> button on the Teen dashboard or parent page.</li>
          <li>Email the DSL: <strong>admin@dglobalgrowthfield.com</strong>, or {COMPANY.email}.</li>
          <li>Call: <Placeholder>DSL PHONE</Placeholder>, or {COMPANY.phone}.</li>
        </ul>
        <p>If a child is in immediate danger, contact the police or emergency services first.</p>
      </>
    ),
  },
  {
    id: "what-happens",
    title: "What happens next",
    body: (
      <ol>
        <li>The DSL acknowledges the report within <Placeholder>X HOURS</Placeholder>.</li>
        <li>The DSL assesses the risk and, where needed, acts at once to protect the child, for example by removing a tutor from the class or suspending an account.</li>
        <li>The concern is investigated fairly and in confidence. The parent is informed unless that would put the child at risk.</li>
        <li>Where the law requires or the child is at risk of harm, we refer the matter to the police or the relevant authorities <Placeholder>e.g. state child protection services</Placeholder>.</li>
        <li>The outcome and actions taken are recorded.</li>
      </ol>
    ),
  },
  {
    id: "records",
    title: "Record keeping and confidentiality",
    body: (
      <p>
        Concerns, decisions and actions are recorded in a secure safeguarding log that only the DSL and authorised admins
        can see. Information is shared only with people who need it to protect the child. Records are kept for{" "}
        <Placeholder>X YEARS</Placeholder>, in line with our <Link href="/privacy" className="font-semibold text-[#512D7C] underline">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: "review",
    title: "Review",
    body: (
      <p>
        This policy is reviewed at least once a year, and after any serious incident. Next review date:{" "}
        <Placeholder>REVIEW DATE</Placeholder>.
      </p>
    ),
  },
];

export default function SafeguardingPage() {
  return (
    <PolicyLayout
      slug="safeguarding"
      badge="Teen Programme · Ages 7–17"
      intro={<p>How we keep children safe on DGG Academy, and how to report a concern.</p>}
      sections={sections}
    />
  );
}
