"use client";

import { useState } from "react";
import { HelpCircle, ChevronDown, BookOpen, CreditCard, Terminal, MessageSquare, ArrowUpRight } from "lucide-react";

interface FAQ {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  icon: React.ReactNode;
  items: FAQ[];
}

export default function FAQPage() {
  const faqCategories: FAQCategory[] = [
    {
      title: "Joining & Pricing",
      icon: <CreditCard size={18} />,
      items: [
        {
          question: "How do I join DGG Academy?",
          answer: "Create a free Student account on the Sign Up page. Our team reviews new student profiles before the full dashboard opens, and we may contact you on WhatsApp. While you wait, you can book a free consultation call so we can recommend the right course for you."
        },
        {
          question: "How much do the courses cost?",
          answer: "Free Foundation courses are free. The Prep Track is a one-time ₦75,000 payment that opens all 4 Prep courses. Business Training is a one-time ₦100,000 payment that opens all 4 Business courses. Advanced career tracks are paid per course and per tier: Basic (modules 1–2), Standard (modules 1–4) or Advance (all 7 modules). Advanced prices differ by course, from ₦50,000 for Basic; each course page shows its exact prices."
        },
        {
          question: "Can I upgrade my tier later?",
          answer: "Yes. On an Advanced course you can move from Basic to Standard or Advance at any time, and you only pay the difference between your current tier and the new one. Your earlier payment always counts."
        },
        {
          question: "How do I pay?",
          answer: "All payments are made online through Paystack. The Paystack checkout shows the payment options available to you, such as card or bank transfer. DGG Academy never sees or stores your card details."
        },
        {
          question: "Can I pay in instalments?",
          answer: "Each package or tier is paid in one payment. If an employer, school or sponsor wants to pay for a group of learners, contact us and we will arrange it with you."
        },
        {
          question: "How long do I keep access?",
          answer: "For life. You keep access to the courses and tiers you have paid for. There is no subscription or renewal fee."
        },
        {
          question: "I paid but my course is still locked. What should I do?",
          answer: "Please don't pay again. Access opens as soon as Paystack confirms the payment, usually within a minute. Refresh the page, or sign out and back in. If it is still locked after a few minutes, email contact@dglobalgrowthfield.com with your name, the course and your Paystack payment reference."
        },
        {
          question: "Can I get a refund?",
          answer: "Fees are non-refundable once course access has been given. If you are charged twice by mistake, the extra charge is refunded once our finance team has checked it, normally within 3–5 working days. See the Refund Policy for the full rules."
        },
        {
          question: "Do you have a programme for children and teenagers?",
          answer: "Yes, the Teen Programme for ages 7–17. A parent or guardian signs up as a Parent, adds each child, and pays for them. It includes 4 free courses, a Prep package (one ₦55,000 payment for all 4 Prep courses) and 10 Main tracks of 12 weeks at Basic ₦26,500, Standard ₦55,000 or Advance ₦100,000 (1, 2 or 3 live classes a week). Children never pay or chat privately with tutors."
        },
        {
          question: "What is the free consultation call?",
          answer: "A free 15–20 minute call on WhatsApp or Google Meet with a DGG Academy advisor. We learn about your background and goals and recommend the best path. Use the “Free consultation call” button on the home page or any course."
        }
      ]
    },
    {
      title: "Courses & Learning",
      icon: <BookOpen size={18} />,
      items: [
        {
          question: "How are the courses organised?",
          answer: "There are four tracks: Free Foundation (digital basics), Prep (career readiness), Business Training (registering and running a business in Nigeria) and Advanced career tracks (job-ready specialisations). Each course is split into modules, and each module has lessons and quizzes. Free courses have 2–3 modules, Prep and Business courses have 5, and Advanced courses have 7."
        },
        {
          question: "Which track should I start with?",
          answer: "If you are new to computers or the internet, start with the free courses. The Prep Track gets you ready for a digital career, Business Training is for founders and business owners, and the Advanced tracks build specialist skills. Not sure? Book a free consultation call."
        },
        {
          question: "Why is a module locked?",
          answer: "Modules open in order. To open the next module, read all the lessons in the current one and pass all its quizzes. On Advanced courses, modules beyond your tier stay locked until you upgrade."
        },
        {
          question: "What is the pass mark for quizzes, and can I retake them?",
          answer: "The pass mark is 80%. You can retake a quiz as many times as you need; read the explanations, revisit the lesson, then try again."
        },
        {
          question: "Are the courses self-paced?",
          answer: "Yes, you learn at your own pace and can study on a computer or phone. Advanced tracks can also include live cohort sessions and one-on-one mentorship; your schedule shows any sessions booked for you."
        },
        {
          question: "Do I get a certificate?",
          answer: "Yes. You earn the Prep certificate by completing all Prep courses, the Business certificate by completing all Business courses, and an Advanced certificate by completing all 7 modules of an Advanced course. Our team checks and issues each certificate, and anyone can confirm it on the Certificate Verification page."
        }
      ]
    },
    {
      title: "Account & Help",
      icon: <Terminal size={18} />,
      items: [
        {
          question: "Why does sign-up ask for my WhatsApp number, school and level of education?",
          answer: "We use them to review your profile, contact you about your learning, and recommend the right courses. We do not sell your data. See the Privacy Policy for details."
        },
        {
          question: "How is my personal information protected?",
          answer: "Your data is stored with Supabase in the European Union and access is restricted, so learners can only see their own records. You can also turn on two-step verification in your profile. The Privacy Policy explains what we collect and your rights."
        },
        {
          question: "I forgot my password. What do I do?",
          answer: "On the Login page, use the password reset option and follow the link we email you to set a new password."
        },
        {
          question: "How do I change my email address?",
          answer: "Email contact@dglobalgrowthfield.com from your current address with the new address you want to use. We confirm it is you, then update your account."
        },
        {
          question: "Which devices and browsers work best?",
          answer: "Any up-to-date browser such as Chrome, Edge, Firefox or Safari, on a computer or a phone. A stable internet connection helps with videos."
        },
        {
          question: "How do I report a problem with the website?",
          answer: "Use the Contact page or email contact@dglobalgrowthfield.com. A screenshot and the page address help us fix it faster."
        },
        {
          question: "How do I report a concern about a child's safety?",
          answer: "Use “Report a concern” on the Teen or parent dashboard, or follow the contact steps in our Child Safeguarding Policy. Concerns go straight to our Designated Safeguarding Lead."
        }
      ]
    }
  ];

  const [activeTab, setActiveTab] = useState<number>(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* HEADER SECTION */}
        <div className="text-center sm:text-left max-w-3xl mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200 text-xs font-black text-[#512d7c] uppercase tracking-widest rounded-full mb-3">
            ❓ HELP CENTRE
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#1A0033] tracking-tight leading-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-2 leading-relaxed">
            Answers about joining, prices and payments, how the courses work, certificates, and your account.
          </p>
        </div>

        {/* INTERACTIVE CATEGORY TABS BANNER */}
        <div className="flex flex-col sm:flex-row bg-slate-50 border border-slate-200 rounded-2xl p-2 mb-8 gap-1 shadow-3xs">
          {faqCategories.map((category, idx) => {
            const isSelected = activeTab === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveTab(idx);
                  setOpenIndex(null);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer border-0 focus:outline-none ${
                  isSelected 
                    ? "bg-[#512d7c] text-white shadow-sm font-black" 
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
                }`}
              >
                {category.icon}
                {category.title}
              </button>
            );
          })}
        </div>

        {/* ACCORDION EXECUTOR STREAM VIEW */}
        <section className="space-y-4 mb-16 text-left">
          {faqCategories[activeTab].items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className={`border rounded-2xl overflow-hidden transition-all bg-slate-50/40 hover:bg-white ${
                  isOpen ? "border-[#512d7c] bg-white shadow-sm ring-2 ring-[#512d7c]/5" : "border-slate-200/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left font-black text-sm sm:text-base text-slate-800 bg-transparent border-0 focus:outline-none cursor-pointer"
                >
                  <span className="flex items-start gap-3">
                    <HelpCircle size={18} className={`mt-0.5 flex-shrink-0 ${isOpen ? "text-[#512d7c]" : "text-slate-400"}`} />
                    {item.question}
                  </span>
                  <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 flex-shrink-0 ${isOpen ? "rotate-180 text-[#512d7c]" : ""}`} />
                </button>
                
                {isOpen && (
                  <div className="px-6 pb-5 pl-12 text-xs sm:text-sm text-slate-500 leading-relaxed bg-white border-t border-slate-100 animate-fadeIn">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* UNRESOLVED TROUBLESHOOTING CALL OUT PANEL */}
        <section className="bg-slate-50 border border-slate-200 p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6 text-left shadow-3xs">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Still have a question?</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-400 leading-relaxed">
              Send us a message, or book a free consultation call and talk to an advisor.
            </p>
          </div>
          <a 
            href="/contact" 
            className="w-full sm:w-auto px-5 py-3.5 bg-[#512d7c] hover:bg-[#3f2261] text-white font-black text-xs uppercase tracking-widest text-center rounded-xl shadow-sm inline-flex items-center justify-center gap-2 transition flex-shrink-0 decoration-none"
          >
            <MessageSquare size={14} /> Contact us <ArrowUpRight size={12} />
          </a>
        </section>

      </div>
    </div>
  );
}