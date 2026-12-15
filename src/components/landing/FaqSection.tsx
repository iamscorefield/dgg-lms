import Link from "next/link";
import { ChevronDown } from "lucide-react";

// answerText: plain-text copy of a JSX answer, word for word, for the FAQPage
// structured data (keep it in sync if the answer changes).
export const FAQS: { question: string; answer: React.ReactNode; answerText?: string }[] = [
  {
    question:
      "1. How does DGG Academy structure its courses (Basic, Standard, and Advance)?",
    answer:
      "Every core career track on learning.dglobalgrowthfield.com follows a structured 3-stage progression: Basic (foundational concepts and core tools), Standard (intermediate workflows, real-world exercises, and applied labs), and Advance (production-grade systems, optimization, and capstone delivery). Each track is organized into 7 structured modules paired with milestone assessments so you progress step-by-step from beginner to job-ready execution. You pay per tier: Basic opens modules 1–2, Standard modules 1–4 and Advance all 7, and you can upgrade later by paying only the difference.",
  },
  {
    question:
      "2. What is the difference between Self-Paced LMS, Live Cohorts, and 1-on-1 Mentorship?",
    answer:
      "Self-Paced LMS gives you immediate, flexible 24/7 access to structured lessons, labs, and automated assessments so you can study on your own schedule. Scheduled Live Cohorts pair you with an instructor and peer group on fixed weekly timetables for live walkthroughs, code/project reviews, and accountability. 1-on-1 Dedicated Mentorship provides personalized private sessions, custom pacing, and direct feedback tailored to your specific career or business goals.",
  },
  {
    question:
      "3. What is the difference between the DGG Prep Program (₦75,000) and the Business Prep Program (₦100,000)?",
    answer:
      "The DGG Prep Program (₦75,000 one-time payment) bundles 4 foundational tech and digital career tracks—covering core digital skills, workplace productivity tools, AI workflows, and career navigation—plus entry into our developer and tech circles. The Business Prep Program (₦100,000 one-time payment) bundles 4 practical venture and corporate compliance tracks covering business structuring, CAC registration workflows, annual returns, tax setup, and trademark protection.",
  },
  {
    question:
      "4. Does completing the Business Prep Program make me a CAC Accredited Agent?",
    answer:
      "No. The Business Prep Program teaches practical compliance execution and awards a DGG Academy certificate of competence, but statutory CAC Accredited Agent and Trademark Attorney status under Nigerian law is restricted to qualified lawyers (NBA), chartered accountants (ICAN/ANAN), and chartered secretaries (ICSAN). Non-accredited graduates operate compliantly either by guiding clients through public self-service portals or by partnering with licensed accredited professionals for formal portal submissions.",
  },
  {
    question:
      "5. How do I earn a certificate, and how can employers verify my credentials?",
    answerText:
      "Certificates are earned through verified competence—not mere enrollment. You complete every required module, which means reading all the lessons and passing every quiz with at least 80% (retakes are allowed). That is all Prep courses for the Prep certificate, all Business courses for the Business certificate, and all 7 modules of an Advanced course for that track. Our team then checks and issues your certificate, which carries a unique serial number that employers can verify anytime on our Public Credential Verification Ledger.",
    answer: (
      <>
        Certificates are earned through verified competence—not mere enrollment.
        You complete every required module, which means reading all the lessons
        and passing every quiz with at least 80% (retakes are allowed). That is
        all Prep courses for the Prep certificate, all Business courses for the
        Business certificate, and all 7 modules of an Advanced course for that
        track. Our team then checks and issues your certificate, which carries a
        unique serial number that employers can verify anytime on our{" "}
        <Link
          href="/resources/certificate-verification"
          className="font-semibold text-[#512d7c] underline hover:text-[#3b0764]"
        >
          Public Credential Verification Ledger
        </Link>
        .
      </>
    ),
  },
  {
    question:
      "6. Do you offer free courses or free starter resources before I pay?",
    answer:
      "Yes. You can create a free learner account on learning.dglobalgrowthfield.com to explore our Free Track courses, starter digital literacy guides, and community resources before committing to a paid bundle or specialized Main Track cohort.",
  },
  {
    question:
      "7. How do the 4-Month Volunteer Residency and DGG NexusHub talent placement work?",
    answer:
      "Qualifying learners and applicants can apply for our 4-month cross-functional residency loop, which combines structured onboarding, bi-weekly production sprints, and real-world software or operational deliverables. Vetted graduates are onboarded onto DGG NexusHub (nexushub.dglobalgrowthfield.com) to connect with remote retainers, startup founders, and corporate roles, governed by our standard 10% placement facilitation framework.",
  },
  {
    question:
      "8. Can companies, schools, or organizations book custom staff training?",
    answer:
      "Yes. Through our Corporate Workforce Training & Enterprise B2B division, we design customized upskilling programs in digital productivity, data analytics, software engineering, cybersecurity, and AI automation for teams. Organizations can request bespoke schedules, dedicated facilitators, progress reporting, and formal corporate invoicing.",
  },
  {
    question:
      "9. What devices and internet speed do I need to use the DGG LMS?",
    answer:
      "Our LMS is engineered to run smoothly on low-latency Nigerian 3G/4G mobile connections as well as broadband Wi-Fi. You can read lessons, take quizzes, and track progress from a smartphone, tablet, or laptop, though a Windows, Mac, or Linux laptop (minimum 8GB RAM recommended for coding/data tracks) is required for hands-on software development, data labs, and capstone builds.",
  },
  {
    question:
      "10. What are your payment options, installment rules, and refund policy?",
    answerText:
      "All tuition and bundle payments are processed securely online via Paystack, using the options its checkout shows you (such as card or bank transfer). Each package or tier is paid in one payment; there are no instalments, and an upgrade costs only the difference between tiers. Because digital enrollment immediately provisions cloud LMS infrastructure, course materials, and mentor capacity, all fees are non-refundable once portal access or live session links are issued—though verified emergencies may qualify for a one-time cohort deferral. See our Refund Policy for full details.",
    answer: (
      <>
        All tuition and bundle payments are processed securely online via
        Paystack, using the options its checkout shows you (such as card or bank
        transfer). Each package or tier is paid in one payment; there are no
        instalments, and an upgrade costs only the difference between tiers.
        Because digital
        enrollment immediately provisions cloud LMS infrastructure, course
        materials, and mentor capacity, all fees are non-refundable once portal
        access or live session links are issued—though verified emergencies may
        qualify for a one-time cohort deferral. See our{" "}
        <Link
          href="/refund-policy"
          className="font-semibold text-[#512d7c] underline hover:text-[#3b0764]"
        >
          Refund Policy
        </Link>{" "}
        for full details.
      </>
    ),
  },
];

/** schema.org FAQPage built from the exact questions and answers above. */
export function faqPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text:
          item.answerText ??
          (typeof item.answer === "string" ? item.answer : ""),
      },
    })),
  };
}

export default function FaqSection() {
  return (
    <section id="faq" className="py-20 bg-gray-50 border-t border-gray-200">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#512d7c] bg-[#f2b42c]/25 px-3 py-1 rounded-full mb-3">
            Got Questions?
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#512d7c]">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-800 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Detailed answers on our 3-stage curriculum, learning modes, prep
            bundles, verifiable credentials, compliance scope, and DGG NexusHub
            residency.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((item, idx) => (
            <details
              key={item.question}
              open={idx === 0}
              className="group bg-white rounded-2xl shadow border border-gray-100 open:border-[#512d7c]/30 transition"
            >
              <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none font-bold text-[#512d7c] text-base sm:text-lg">
                <span>{item.question}</span>
                <ChevronDown className="w-5 h-5 text-[#f2b42c] shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-6 pt-0 text-sm sm:text-base text-gray-800 leading-relaxed border-t border-gray-100">
                <p className="pt-4">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}