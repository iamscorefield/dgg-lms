import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = publicPageMeta({
  title: "Platform Sitemap & Ecosystem Directory | DGG Academy",
  description:
    "Every page on DGG Academy: courses and tracks, accounts, resources, certificate verification, policies and D-Global Growthfield services.",
  path: "/sitemap",
});

interface MapItem {
  title: string;
  description: string;
  href: string;
  badge?: string;
  isExternal?: boolean;
}

interface MapCategory {
  category: string;
  tagline: string;
  accent: string;
  items: MapItem[];
}

const SITEMAP_DATA: MapCategory[] = [
  {
    category: "Courses & Learning Tracks",
    tagline: "Four stages: Free, Prep, Business and Advanced career tracks.",
    accent: "border-[#512D7C]",
    items: [
      { title: "Free Foundation Courses", description: "4 free courses: computer basics, web browsers, office tools and AI research.", href: "/tracks/free-foundation", badge: "Free" },
      { title: "Prep Track", description: "4 courses on digital foundations, mindset, online learning and portfolios. ₦75,000 one-time.", href: "/tracks/prep", badge: "4 Courses" },
      { title: "Business Training", description: "4 courses on CAC registration, entity setup, annual returns and business planning. ₦100,000 one-time.", href: "/tracks/business", badge: "4 Courses" },
      { title: "Advanced Career Tracks", description: "20 career tracks with 7 modules each. Pay per tier: Basic, Standard or Advance.", href: "/tracks/advanced", badge: "20 Tracks" },
      { title: "Request 1-on-1 Mentorship", description: "Ask for private sessions with a DGG tutor, planned around your goals.", href: "/mentorship-request" },
      { title: "Home: Course Catalogue", description: "Browse every published course with its modules and prices.", href: "/#enrollment-pricing" },
    ],
  },
  {
    category: "Accounts",
    tagline: "Sign up, log in, and family accounts for parents and teens.",
    accent: "border-[#F2B42C]",
    items: [
      { title: "Create an Account", description: "Sign up free and start the foundation courses once approved.", href: "/signup" },
      { title: "Log In", description: "Students, tutors, parents and admins log in here.", href: "/login" },
      { title: "Teen Login", description: "Teens log in with the username and PIN their parent set.", href: "/teen-login" },
      { title: "Family Dashboard", description: "Parents manage children, Teen Programme payments and settings.", href: "/family" },
    ],
  },
  {
    category: "Resources",
    tagline: "Guides, answers, radio and certificate checks.",
    accent: "border-[#512D7C]",
    items: [
      { title: "FAQ", description: "Answers about courses, payments, upgrades, certificates and accounts.", href: "/resources/faq" },
      { title: "LMS Guide", description: "Step-by-step guide to signing up, enrolling, learning and passing quizzes.", href: "/resources/lms-guide" },
      { title: "Certificate Verification", description: "Employers can check a DGG Academy certificate by its code.", href: "/resources/certificate-verification", badge: "Live Lookup" },
      { title: "Radio Programme", description: "Weekly shows on Top Radio 90.9 FM (Lagos) and Sweet FM 107.1 (Abeokuta).", href: "/resources/radio-program" },
      { title: "Seminars & Webinars", description: "Get notified about upcoming DGG events and watch on YouTube.", href: "/resources/seminar-webinar" },
      { title: "DGG Live Stream", description: "Listen to DGG broadcasts online.", href: "https://live.dglobalgrowthfield.com", badge: "Live Audio" },
    ],
  },
  {
    category: "D-Global Growthfield",
    tagline: "Our parent company's services, talent network and campuses.",
    accent: "border-[#F2B42C]",
    items: [
      { title: "DGG NexusHub", description: "Talent network connecting trained learners with work opportunities.", href: "https://nexushub.dglobalgrowthfield.com" },
      { title: "Tech Services", description: "Software and web development for businesses.", href: "https://www.dglobalgrowthfield.com/services/tech" },
      { title: "Business Services", description: "Business registration and compliance support.", href: "https://www.dglobalgrowthfield.com/services/business" },
      { title: "Corporate Training", description: "Staff training programmes for organisations.", href: "https://www.dglobalgrowthfield.com/CorporateTraining" },
      { title: "Campuses", description: "Our campus locations.", href: "https://www.dglobalgrowthfield.com/campuses" },
      { title: "Become a Tutor", description: "Apply to teach on DGG Academy.", href: "https://apply.dglobalgrowthfield.com/tutor" },
    ],
  },
  {
    category: "Legal & Contact",
    tagline: "Policies that govern DGG Academy, and how to reach us.",
    accent: "border-[#512D7C]",
    items: [
      { title: "Contact Us", description: "Send us a message and we will reply by email or WhatsApp.", href: "/contact" },
      { title: "Terms of Use", description: "The rules for using DGG Academy, payments and certificates.", href: "/terms" },
      { title: "Privacy Policy", description: "How we collect, use and protect your data under the NDPA.", href: "/privacy" },
      { title: "Refund Policy", description: "When fees can be refunded, how upgrades work and how to ask.", href: "/refund-policy" },
      { title: "Safeguarding Policy", description: "How we keep teen learners safe, and how to raise a concern.", href: "/safeguarding" },
    ],
  },
];

export default function SitemapPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF9] text-slate-900 font-sans antialiased">
      {/* Top Banner */}
      <section className="bg-gradient-to-r from-[#1A0B2E] via-[#3B0764] to-[#512D7C] text-white border-b-4 border-[#F2B42C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2B42C]/20 border border-[#F2B42C]/40 text-[#F2B42C] text-xs font-semibold uppercase tracking-wider mb-4">
              Site Directory
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              DGG Academy Sitemap
            </h1>
            <p className="mt-4 text-slate-300 text-sm sm:text-lg leading-relaxed">
              Every page on DGG Academy in one place: courses, accounts, resources, policies and links to D-Global Growthfield services.
</p>
          </div>
        </div>
      </section>

      {/* Directory Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="space-y-12">
          {SITEMAP_DATA.map((section, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-2xl border-l-4 ${section.accent} border-t border-r border-b border-slate-200/80 p-6 sm:p-8 shadow-sm`}
            >
              {/* Category Header */}
              <div className="mb-6">
                <span className="text-xs font-bold text-[#F2B42C] uppercase tracking-wider">
                  Section 0{idx + 1}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#3B0764] mt-0.5">
                  {section.category}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {section.tagline}
                </p>
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.items.map((item, itemIdx) => {
                  const isExternal = item.isExternal || item.href.startsWith("http");
                  const content = (
                    <div className="h-full p-4 rounded-xl bg-slate-50 hover:bg-[#512D7C]/5 border border-slate-100 hover:border-[#512D7C]/20 transition-all duration-200 flex flex-col justify-between group">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h3 className="font-bold text-sm text-slate-800 group-hover:text-[#512D7C] transition-colors flex items-center gap-1.5">
                            {item.title}
                            {isExternal && (
                              <span className="text-[10px] text-slate-400 group-hover:text-[#512D7C]">↗</span>
                            )}
                          </h3>
                          {item.badge && (
                            <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F2B42C]/20 border border-[#F2B42C]/40 text-[#92400E]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-[#512D7C] font-semibold">
                        <span className="group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                          Open →
                        </span>
                        <code className="text-[10px] font-mono text-slate-400 font-normal">
                          {item.href.replace("https://", "")}
                        </code>
                      </div>
                    </div>
                  );

                  return isExternal ? (
                    <a
                      key={itemIdx}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full"
                    >
                      {content}
                    </a>
                  ) : (
                    <Link key={itemIdx} href={item.href} className="block h-full">
                      {content}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Global Hub Footer Card */}
        <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#1A0B2E] text-white border border-[#3B0764] shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-[#F2B42C] uppercase tracking-wider">
              Need Help?
            </span>
            <h3 className="text-lg font-bold text-white mt-1">
              Not Sure Where to Start?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Start with the free foundation courses, or send us a message and we will point you to the right track.
</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/contact"
              className="py-3 px-5 rounded-xl bg-[#F2B42C] text-slate-900 font-bold text-xs hover:bg-[#f3bc42] transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/tracks/free-foundation"
              className="py-3 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-colors"
            >
              Start Free Courses
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <p>© 2026 D-Global Growthfield Limited. All rights reserved. Operating across Lagos & Ogun State, Nigeria.</p>
      </footer>
    </main>
  );
}