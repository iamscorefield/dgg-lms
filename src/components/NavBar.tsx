/* eslint-disable @next/next/no-img-element -- plain <img> on purpose: logo sized by responsive height classes with auto width. */
"use client";
import Link from "next/link";

import { useState, useEffect, useRef } from "react";
import CourseSearch, { type SearchCourse } from "@/components/CourseSearch";
import type { PopupCourse } from "@/app/api/popup-courses/route";

interface NavCourseLink {
  name: string;
  path: string;
  isAction?: boolean;
}

// Used until /api/popup-courses answers (and if it fails). Same courses and course pages.
const fallbackFreeCoursesList: NavCourseLink[] = [
  { name: "Introduction to AI, Smart Online Research & Digital Opportunities", path: "/courses/introduction-to-ai-smart-online-research-and-digital-opportunities" },
  { name: "Mastering the Internet & Web Browsers", path: "/courses/mastering-the-internet-and-web-browsers" },
  { name: "Everyday Workspace Productivity Tools", path: "/courses/everyday-workspace-productivity-tools" },
  { name: "Computer Basics for Beginners", path: "/courses/computer-basics-for-beginners" },
  { name: "Explore All Free Resources", path: "/signup?track=free", isAction: true },
];

const fallbackPrepCoursesList: NavCourseLink[] = [
  { name: "Portfolio Building, Starting From Zero, Interviews & Online Opportunities", path: "/courses/portfolio-building-starting-from-zero-interviews-and-online-opportunities" },
  { name: "Digital Mindset, Discipline, Communication & Goal Setting", path: "/courses/digital-mindset-discipline-communication-and-goal-setting" },
  { name: "Smart Online Learning & Navigating Digital Career Paths", path: "/courses/smart-online-learning-and-navigating-digital-career-paths" },
  { name: "Complete Digital & Computer Foundations", path: "/courses/complete-digital-and-computer-foundations" },
  { name: "Start your Prep Journey", path: "/signup?track=prep", isAction: true },
];

const fallbackBusinessCoursesList: NavCourseLink[] = [
  { name: "Get To Know Legal Registration of Business in Nigeria (Guide to CAC, NRS & Others)", path: "/courses/get-to-know-legal-registration-of-business-in-nigeria-guide-to-cac-nrs-and-others" },
  { name: "Business Operations, Planning, Pitch Deck & Scale Frameworks", path: "/courses/business-operations-planning-pitch-deck-and-scale-frameworks" },
  { name: "Advanced Business Registration & Corporate Entity Setup Sprints", path: "/courses/advanced-business-registration-and-corporate-entity-setup-sprints" },
  { name: "Annual Returns, Compliance & Regulatory Filings", path: "/courses/annual-returns-compliance-and-regulatory-filings" },
  { name: "Explore Business Startup Hub", path: "/signup?track=business", isAction: true },
];

const fallbackMainCoursesList: NavCourseLink[] = [
  { name: "Full Stack Software Engineering", path: "/courses/full-stack-software-engineering" },
  { name: "UI/UX Design Mastery", path: "/courses/ui-ux-design-mastery" },
  { name: "Commercial Graphics Design", path: "/courses/commercial-graphics-design" },
  { name: "3D Design & Commercial Animation", path: "/courses/3d-design-and-commercial-animation" },
  { name: "Data Analytics & Business Intelligence", path: "/courses/data-analytics-and-business-intelligence" },
  { name: "Cyber Security & Ethical Defense", path: "/courses/cyber-security-and-ethical-defense" },
  { name: "Digital Product Design", path: "/courses/digital-product-design" },
  { name: "B2B/B2C Lead Generation & Consultative Sales Pitch", path: "/courses/b2b-b2c-lead-generation-and-consultative-sales-pitch" },
  { name: "Executive Virtual Assistant & Remote Operations", path: "/courses/executive-virtual-assistant-and-remote-operations" },
  { name: "Database Engineering & Administration", path: "/courses/database-engineering-and-administration" },
  { name: "Social Media Management & Brand Growth", path: "/courses/social-media-management-and-brand-growth" },
  { name: "Applied AI Mastery", path: "/courses/applied-ai-mastery" },
  { name: "Brand Host, Media Presenter & Commercial Ambassador", path: "/courses/brand-host-media-presenter-and-commercial-ambassador" },
  { name: "Modern Project Management", path: "/courses/modern-project-management" },
  { name: "Full-Funnel Digital Marketing", path: "/courses/full-funnel-digital-marketing" },
  { name: "Search Engine Optimization (SEO)", path: "/courses/search-engine-optimization-seo" },
  { name: "E-commerce Store Development & Operations", path: "/courses/e-commerce-store-development-and-operations" },
  { name: "Digital Business Analysis & Visual Intelligence", path: "/courses/digital-business-analysis-and-visual-intelligence" },
  { name: "Applied Data Science & Knowledge Discovery", path: "/courses/applied-data-science-and-knowledge-discovery" },
  { name: "Cloud Computing & DevOps Engineering", path: "/courses/cloud-computing-and-devops-engineering" },
  { name: "Sign up for a career track", path: "/signup?track=advance-skills", isAction: true },
];

const resourcesList = [
  { name: "LMS Guide", path: "/resources/lms-guide" },
  { name: "Seminar/Webinar", path: "/resources/seminar-webinar" },
  { name: "Radio Program", path: "/resources/radio-program" },
  { name: "FAQs", path: "/resources/faq" },
  { name: "Certificate Verification", path: "/resources/certificate-verification" },
];

export default function NavBar() {
  const [activeMenu, setActiveMenu] = useState<"courses" | "resources" | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<
    "free" | "prep" | "business" | "main" | null
  >("free");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchCourses, setSearchCourses] = useState<SearchCourse[]>([]);

  const [freeCoursesList, setFreeCoursesList] = useState<NavCourseLink[]>(fallbackFreeCoursesList);
  const [prepCoursesList, setPrepCoursesList] = useState<NavCourseLink[]>(fallbackPrepCoursesList);
  const [businessCoursesList, setBusinessCoursesList] = useState<NavCourseLink[]>(
    fallbackBusinessCoursesList
  );
  const [mainCoursesList, setMainCoursesList] = useState<NavCourseLink[]>(fallbackMainCoursesList);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Published adult courses (same list as the course showcase). Menu items and
    // search results open the course page itself, not sign-up.
    async function fetchRealCourses() {
      try {
        const res = await fetch("/api/popup-courses");
        if (!res.ok) return;
        const { courses } = (await res.json()) as { courses: PopupCourse[] };
        if (!isMounted || !Array.isArray(courses) || courses.length === 0) return;

        setSearchCourses(
          courses.map((c) => ({
            slug: c.slug,
            title: c.title,
            trackName: c.trackName,
            shortDescription: c.shortDescription,
          }))
        );

        const linksFor = (type: PopupCourse["type"]) =>
          courses.filter((c) => c.type === type).map((c) => ({ name: c.title, path: `/courses/${c.slug}` }));
        const free = linksFor("free");
        const prep = linksFor("prep");
        const business = linksFor("business");
        const main = linksFor("main");

        if (free.length > 0) {
          setFreeCoursesList([...free, { name: "Explore All Free Resources", path: "/signup?track=free", isAction: true }]);
        }
        if (prep.length > 0) {
          setPrepCoursesList([...prep, { name: "Start your Prep Journey", path: "/signup?track=prep", isAction: true }]);
        }
        if (business.length > 0) {
          setBusinessCoursesList([
            ...business,
            { name: "Explore Business Startup Hub", path: "/signup?track=business", isAction: true },
          ]);
        }
        if (main.length > 0) {
          setMainCoursesList([
            ...main,
            { name: "Sign up for a career track", path: "/signup?track=advance-skills", isAction: true },
          ]);
        }
      } catch {
        // Keep the fallback lists if the request fails.
      }
    }

    fetchRealCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="fixed top-9 sm:top-10 left-0 right-0 bg-white shadow-md z-40 border-b border-slate-200/40 font-sans">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-10">
        {/* SINGLE ROW NAV SYSTEM */}
        <div
          className="flex items-center justify-between py-2 sm:py-3 gap-1 sm:gap-4 relative"
          ref={menuRef}
        >
          {/* 1. LEFT SEGMENT: BRAND LOGO */}
          <div className="flex items-center flex-shrink-0">
            <Link href="/" className="flex items-center">
              <img
                                src="/images/logo-crest.png"
                alt="DGG Academy"
                className="h-8 w-8 xs:h-9 xs:w-9 sm:h-12 sm:w-12 object-contain"
              />
            </Link>
          </div>

          {/* 2. MIDDLE SEGMENT: CENTRAL HUB CONSOLE */}
          <div className="flex items-center justify-center gap-2 xs:gap-3 sm:gap-6 flex-1 px-1">
            {/* Courses Dropdown with Expandable Accordion Categories */}
            <div className="relative static sm:relative">
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === "courses" ? null : "courses")}
                className={`inline-flex items-center gap-0.5 xs:gap-1 text-[11px] xs:text-xs sm:text-sm font-black border-0 bg-transparent cursor-pointer transition-colors ${
                  activeMenu === "courses"
                    ? "text-[#512d7c]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Courses
                <svg
                  className={`w-2.5 h-2.5 transform transition-transform ${
                    activeMenu === "courses" ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {activeMenu === "courses" && (
                <div className="absolute left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 mt-3 w-auto sm:w-[480px] bg-white border border-slate-200 shadow-2xl rounded-2xl p-3 max-h-[420px] overflow-y-auto custom-scrollbar animate-fade-in z-50">
                  <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase block px-3 pt-1 pb-2">
                    Select Curriculum Track
                  </span>

                  <div className="space-y-2">
                    {/* 1. FREE COURSES ACCORDION */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategory(expandedCategory === "free" ? null : "free")
                        }
                        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-black text-[#512d7c] bg-transparent border-0 cursor-pointer hover:bg-purple-50/50"
                      >
                        <span>FREE COURSES</span>
                        <span>{expandedCategory === "free" ? "−" : "+"}</span>
                      </button>
                      {expandedCategory === "free" && (
                        <div className="px-4 pb-3 space-y-1.5 border-t border-slate-100 bg-white pt-2">
                          {freeCoursesList.map((item, idx) => (
                            <a
                              key={idx}
                              href={item.path}
                              onClick={() => setActiveMenu(null)}
                              className={`block text-xs font-bold py-1 transition-all decoration-none ${
                                item.isAction
                                  ? "text-[#512d7c] font-black mt-1.5 pt-1.5 border-t border-slate-100"
                                  : "text-slate-600 hover:text-[#512d7c]"
                              }`}
                            >
                              {item.isAction ? item.name : `• ${item.name}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. PREP COURSES ACCORDION */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategory(expandedCategory === "prep" ? null : "prep")
                        }
                        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-black text-[#512d7c] bg-transparent border-0 cursor-pointer hover:bg-purple-50/50"
                      >
                        <span>PREP COURSES</span>
                        <span>{expandedCategory === "prep" ? "−" : "+"}</span>
                      </button>
                      {expandedCategory === "prep" && (
                        <div className="px-4 pb-3 space-y-1.5 border-t border-slate-100 bg-white pt-2">
                          {prepCoursesList.map((item, idx) => (
                            <a
                              key={idx}
                              href={item.path}
                              onClick={() => setActiveMenu(null)}
                              className={`block text-xs font-bold py-1 transition-all decoration-none ${
                                item.isAction
                                  ? "text-[#512d7c] font-black mt-1.5 pt-1.5 border-t border-slate-100"
                                  : "text-slate-600 hover:text-[#512d7c]"
                              }`}
                            >
                              {item.isAction ? item.name : `• ${item.name}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 3. BUSINESS COURSES ACCORDION */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategory(expandedCategory === "business" ? null : "business")
                        }
                        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-black text-amber-700 bg-transparent border-0 cursor-pointer hover:bg-amber-50/50"
                      >
                        <span>BUSINESS COURSES</span>
                        <span>{expandedCategory === "business" ? "−" : "+"}</span>
                      </button>
                      {expandedCategory === "business" && (
                        <div className="px-4 pb-3 space-y-1.5 border-t border-slate-100 bg-white pt-2">
                          {businessCoursesList.map((item, idx) => (
                            <a
                              key={idx}
                              href={item.path}
                              onClick={() => setActiveMenu(null)}
                              className={`block text-xs font-bold py-1 transition-all decoration-none ${
                                item.isAction
                                  ? "text-amber-700 font-black mt-1.5 pt-1.5 border-t border-slate-100"
                                  : "text-slate-600 hover:text-amber-800"
                              }`}
                            >
                              {item.isAction ? item.name : `• ${item.name}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 4. MAIN / ADVANCE COURSES ACCORDION */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategory(expandedCategory === "main" ? null : "main")
                        }
                        className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-black text-[#512d7c] bg-transparent border-0 cursor-pointer hover:bg-purple-50/50"
                      >
                        <span>MAIN / ADVANCE COURSES</span>
                        <span>{expandedCategory === "main" ? "−" : "+"}</span>
                      </button>
                      {expandedCategory === "main" && (
                        <div className="px-4 pb-3 space-y-1.5 border-t border-slate-100 bg-white pt-2 max-h-48 overflow-y-auto">
                          {mainCoursesList.map((item, idx) => (
                            <a
                              key={idx}
                              href={item.path}
                              onClick={() => setActiveMenu(null)}
                              className={`block text-xs font-bold py-1 transition-all decoration-none ${
                                item.isAction
                                  ? "text-amber-600 font-black mt-2 pt-2 border-t border-slate-100"
                                  : "text-slate-600 hover:text-[#512d7c]"
                              }`}
                            >
                              {item.isAction ? item.name : `• ${item.name}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Resources Dropdown */}
            <div className="relative static sm:relative">
              <button
                type="button"
                onClick={() => setActiveMenu(activeMenu === "resources" ? null : "resources")}
                className={`inline-flex items-center gap-0.5 xs:gap-1 text-[11px] xs:text-xs sm:text-sm font-black border-0 bg-transparent cursor-pointer transition-colors ${
                  activeMenu === "resources"
                    ? "text-[#512d7c]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Resources
                <svg
                  className={`w-2.5 h-2.5 transform transition-transform ${
                    activeMenu === "resources" ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {activeMenu === "resources" && (
                <div className="absolute left-2 right-2 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 mt-3 w-auto sm:w-56 bg-white border border-slate-200 shadow-xl rounded-2xl p-2 animate-fade-in z-50">
                  <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase block px-4 pt-2 pb-1">
                    Knowledge Base
                  </span>
                  {resourcesList.map((resource, idx) => (
                    <a
                      key={idx}
                      href={resource.path}
                      className="block text-xs font-bold text-slate-700 hover:text-[#512d7c] hover:bg-purple-50/50 px-4 py-2.5 rounded-xl transition-all text-left decoration-none"
                    >
                      {resource.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* DESKTOP SEARCH INPUT */}
            <CourseSearch courses={searchCourses} placeholder="What do you want to learn?" variant="desktop" />

            {/* MOBILE SEARCH TOGGLE */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-1.5 text-slate-500 hover:text-[#512d7c] bg-slate-50 hover:bg-purple-50 rounded-full border-0 cursor-pointer transition-colors"
              aria-label="Search courses"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>

          {/* 3. RIGHT SEGMENT: LOGIN & SIGN UP */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Link
              href="/#parents"
              className="hidden lg:inline-block px-3 py-2 text-xs font-black text-[#512d7c] hover:underline decoration-none"
            >
              Parents
            </Link>
            <a
              href="/login"
              className="px-2.5 py-1.5 sm:px-4 sm:py-2 text-[10px] sm:text-xs text-center font-black text-[#512d7c] border border-[#512d7c] sm:border-2 rounded-md sm:rounded-full hover:bg-[#512d7c] hover:text-white transition-all decoration-none"
            >
              Login
            </a>
            <a
              href="/signup"
              className="px-2.5 py-1.5 sm:px-4 sm:py-2.5 text-[10px] sm:text-xs text-center font-black text-black bg-[#f2b42c] rounded-md sm:rounded-full hover:bg-[#e0a51a] transition-all shadow-xs decoration-none"
            >
              Sign Up
            </a>
          </div>
        </div>

        {/* MOBILE SEARCH OVERLAY */}
        {mobileSearchOpen && (
          <div className="pb-3 pt-1 border-t border-slate-100 animate-fade-in">
            <CourseSearch courses={searchCourses} placeholder="Search courses…" variant="mobile" />
          </div>
        )}
      </div>
    </header>
  );
}