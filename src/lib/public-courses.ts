// src/lib/public-courses.ts
// Read-only course catalogue for the PUBLIC info pages (/tracks/*, /courses/*,
// landing course grid, sitemap). Reads the existing `courses` and
// `course_modules` tables with the anon key (both are already publicly
// readable). Only catalogue fields are selected: never lessons, quizzes,
// videos or anything behind login.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { BUNDLE_PRICES_NGN } from "./payments";

export type CourseType = "free" | "prep" | "business" | "main";

export type TrackInfo = {
  type: CourseType;
  slug: string; // URL: /tracks/<slug>
  name: string; // page heading / title
  shortName: string;
  signupHref: string; // EXISTING signup flow
  modes: string[];
  pricing: string; // one-line, human readable
  title: string; // <title>
  description: string; // meta description
  intro: string;
};

export const TRACKS: TrackInfo[] = [
  {
    type: "free",
    slug: "free-foundation",
    name: "Free Foundation: Digital Basics",
    shortName: "Free Foundation",
    signupHref: "/signup?track=free",
    modes: ["Self-paced"],
    pricing: "Free. Create a free account to start.",
    title: "Free Foundation: Digital Basics | DGG Academy",
    description:
      "Free online digital skills courses in Nigeria: computer basics, internet and browsers, Microsoft Office, Google Apps and AI research. Sign up free today.",
    intro:
      "Start from zero with free, beginner-friendly courses on computer basics, the internet, everyday office tools and AI. No payment needed: create a free account and learn at your own pace.",
  },
  {
    type: "prep",
    slug: "prep",
    name: "Prep Track: Digital Career Readiness",
    shortName: "Prep Track",
    signupHref: "/signup?track=prep",
    modes: ["Self-paced"],
    pricing: `₦${BUNDLE_PRICES_NGN.prep.toLocaleString("en-NG")} one-time package payment for all Prep courses.`,
    title: "Prep Track: Digital Career Readiness | DGG Academy",
    description:
      "Get ready for a tech career with the DGG Prep Track: digital foundations, mindset, smart online learning and portfolio building. One-time package price.",
    intro:
      "The Prep Track gets you ready for a digital career: solid computer foundations, a strong learning mindset, smart online study habits, and portfolio, interview and online opportunity skills. One payment unlocks every Prep course.",
  },
  {
    type: "business",
    slug: "business",
    name: "Business Training: Startup & Compliance",
    shortName: "Business Training",
    signupHref: "/signup?track=business",
    modes: ["Self-paced"],
    pricing: `₦${BUNDLE_PRICES_NGN.business.toLocaleString("en-NG")} one-time package payment for all Business courses.`,
    title: "Business Training: Startup & Compliance | DGG Academy",
    description:
      "Practical business training in Nigeria: CAC registration, annual returns, compliance, planning, pitch decks and scaling. One payment unlocks all courses.",
    intro:
      "Business Training teaches founders and professionals how to register, run and grow a compliant business in Nigeria: CAC registration, corporate setup, annual returns and filings, planning, pitch decks and scale frameworks.",
  },
  {
    type: "main",
    slug: "advanced",
    name: "Advanced Career Tracks",
    shortName: "Advanced",
    signupHref: "/signup?track=advance-skills",
    modes: ["Self-paced", "Live cohort", "1-on-1 mentorship"],
    pricing:
      "Pay per tier: Basic (Modules 1–2), Standard (Modules 1–4) or Advance (all 7 modules).",
    title: "Advanced Tech Career Courses in Nigeria | DGG Academy",
    description:
      "Job-ready tech courses in Nigeria: full-stack, UI/UX, data analytics, cyber security, SEO, cloud and DevOps, AI and more. 7 modules, pay per tier.",
    intro:
      "Our Advanced career tracks are 7-module, job-ready programmes in software engineering, design, data, security, marketing, cloud and business. Each tier ends with a mini-project, and the final module includes a capstone and career preparation.",
  },
];

export function trackByType(type: string): TrackInfo | undefined {
  return TRACKS.find((t) => t.type === type);
}

export function trackBySlug(slug: string): TrackInfo | undefined {
  return TRACKS.find((t) => t.slug === slug);
}

export type PublicCourse = {
  id: number;
  slug: string;
  title: string;
  shortTitle: string; // part of the title before ":"
  type: CourseType;
  track: TrackInfo;
  shortDescription: string;
  fullDescription: string;
  outcomes: string[];
  modules: { title: string; summary: string | null }[];
  level: string | null;
  duration: string | null;
  isFree: boolean;
  tierPrices: { basic: number; standard: number; advance: number } | null;
};

/** URL slug from the part of the title before the first colon. */
export function slugify(text: string): string {
  return text
    .split(":")[0]
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function anonClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

function toStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "")
    : [];
}

/** All published courses, in catalogue order (same order as the admin list). */
export async function getPublicCourses(): Promise<PublicCourse[]> {
  const supabase = anonClient();

  const [{ data: courses, error }, { data: modules }] = await Promise.all([
    supabase
      .from("courses")
      .select(
        "id, title, short_description, description, full_description, what_you_learn, course_type, level, duration, is_free, status, price, basic_price, standard_price, advance_price, created_at"
      )
      .eq("status", "published")
      // Teen Programme courses are only shown inside the teen area.
      .or("course_type.is.null,course_type.not.like.teen_%")
      .order("created_at", { ascending: true }),
    supabase
      .from("course_modules")
      .select("course_id, sort_order, title, summary")
      .order("sort_order", { ascending: true }),
  ]);

  if (error || !courses) {
    console.error("public-courses: failed to load courses", error);
    return [];
  }

  const seen = new Set<string>();
  const result: PublicCourse[] = [];

  for (const c of courses) {
    const track = trackByType(String(c.course_type ?? ""));
    if (!track) continue;

    let slug = slugify(String(c.title ?? "")) || `course-${c.id}`;
    if (seen.has(slug)) slug = `${slug}-${c.id}`;
    seen.add(slug);

    const title = String(c.title ?? "").trim();
    const shortDescription = String(
      c.short_description ?? c.description ?? ""
    ).trim();

    const basic = Number(c.basic_price ?? c.price ?? 0);
    const standard = Number(c.standard_price ?? 0);
    const advance = Number(c.advance_price ?? 0);

    result.push({
      id: Number(c.id),
      slug,
      title,
      shortTitle: title.split(":")[0].trim(),
      type: track.type,
      track,
      shortDescription,
      fullDescription: String(c.full_description ?? c.description ?? shortDescription).trim(),
      outcomes: toStringList(c.what_you_learn),
      modules: (modules ?? [])
        .filter((m) => m.course_id === c.id)
        .map((m) => ({ title: String(m.title ?? ""), summary: m.summary ?? null })),
      level: c.level ?? null,
      duration: c.duration ?? null,
      isFree: track.type === "free",
      tierPrices:
        track.type === "main" && basic > 0
          ? { basic, standard, advance }
          : null,
    });
  }

  return result;
}

export async function getPublicCourse(slug: string): Promise<PublicCourse | null> {
  const all = await getPublicCourses();
  return all.find((c) => c.slug === slug) ?? null;
}

export function formatNaira(n: number): string {
  return `₦${n.toLocaleString("en-NG")}`;
}

/**
 * "<Course Name> Course in Nigeria | DGG Academy", shortened when that is
 * too long for search results (Google shows roughly 60 characters).
 */
const TITLE_OVERRIDES: Record<string, string> = {
  "b2b-b2c-lead-generation-and-consultative-sales-pitch":
    "B2B/B2C Lead Generation & Sales Course | DGG Academy",
  "brand-host-media-presenter-and-commercial-ambassador":
    "Brand Host & Media Presenter Course in Nigeria | DGG Academy",
  "get-to-know-legal-registration-of-business-in-nigeria-guide-to-cac-nrs-and-others":
    "Business Registration in Nigeria (CAC) Course | DGG Academy",
  "smart-online-learning-and-navigating-digital-career-paths":
    "Smart Online Learning & Digital Careers | DGG Academy",
  "digital-mindset-discipline-communication-and-goal-setting":
    "Digital Mindset, Discipline & Goal Setting | DGG Academy",
  "business-operations-planning-pitch-deck-and-scale-frameworks":
    "Business Planning & Pitch Deck Course | DGG Academy",
  "advanced-business-registration-and-corporate-entity-setup-sprints":
    "Corporate Entity Setup & Registration Course | DGG Academy",
  "introduction-to-ai-smart-online-research-and-digital-opportunities":
    "Introduction to AI & Online Research Course | DGG Academy",
  "portfolio-building-starting-from-zero-interviews-and-online-opportunities":
    "Portfolio Building & Interview Prep Course | DGG Academy",
};

export function courseMetaTitle(c: PublicCourse): string {
  if (TITLE_OVERRIDES[c.slug]) return TITLE_OVERRIDES[c.slug];
  const name = c.shortTitle.replace(/\s*\(.*\)\s*$/, "");
  const candidates = [
    `${name} Course in Nigeria | DGG Academy`,
    `${name} Course | DGG Academy`,
    `${name} | DGG Academy`,
  ];
  return candidates.find((t) => t.length <= 62) ?? candidates[2];
}

/** Meta description 140–160 chars, built from the course's own description. */
export function courseMetaDescription(c: PublicCourse): string {
  let text = c.shortDescription
    .replace(/^description:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.\s]+$/, "");

  // Too long: end at the last list comma that keeps it readable.
  if (text.length > 148) {
    const cut = text.lastIndexOf(", ", 136);
    text =
      cut >= 80
        ? `${text.slice(0, cut)} and more`
        : text.slice(0, 145).replace(/\s+\S*$/, "");
  }
  text += ".";

  // Pad short ones with the longest suffix that still fits in 160.
  const suffixes = c.isFree
    ? [" Free online course in Nigeria by DGG Academy.", " Free online course in Nigeria.", " Free online course."]
    : [" Online course in Nigeria by DGG Academy.", " Online course in Nigeria.", " Learn online."];
  const fit = suffixes.find((s) => text.length + s.length <= 160);
  if (fit) text += fit;
  return text;
}
