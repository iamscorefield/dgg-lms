import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

const FAQ_ITEMS = [
  {
    question: "How do I join a live class?",
    answer:
      "Live sessions are listed on your Schedule page (group study with your tutor) and on Peer Sessions. When your tutor adds a meeting link, a “Join Live Session” button appears on the session.",
  },
  {
    question: "Can I learn at my own pace?",
    answer:
      "Yes. Every module has a video lesson, PDF notes and a quiz, and your progress is saved as you go. Live group study, peer sessions and 1-to-1 mentorship are optional extras.",
  },
  {
    question: "How do payments and refunds work?",
    answer:
      "All payments go through Paystack, as one-time payments. Fees are non-refundable once course access has been given. The exceptions are a duplicate charge, no access because of a problem on our side, or a course we cancel. On Advanced courses, upgrading to a higher tier costs only the difference. See the Refund Policy at /refund-policy for full details.",
  },
  {
    question: "Will I get a certificate?",
    answer:
      "Yes. For Prep and Business, finish every course in the package. For an Advanced course, finish all 7 modules on the Advance tier. The admin team then issues your certificate with a unique code, and you can download it from the Certificates page.",
  },
  {
    question: "How do I contact my tutor?",
    answer:
      "Open the Community page: it shows your assigned tutor and your class group. For anything else, message us through the Contact page.",
  },
];

export default async function FAQPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-6 lg:p-10">
        <h1 className="text-3xl font-bold text-[#512d7c] mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-gray-700 mb-8 max-w-2xl">
          Quick answers to common questions about using DGG Academy as a
          student.
        </p>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={idx}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4"
            >
              <summary className="cursor-pointer text-sm sm:text-base font-semibold text-[#512d7c]">
                {item.question}
              </summary>
              <p className="mt-2 text-sm text-gray-700">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
