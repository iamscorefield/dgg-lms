// GET /api/popup-courses
// Slim, public course list for the site-wide course showcase pop-up
// (LmsPopup). Catalogue fields only, published adult courses only (teen
// courses are already excluded by getPublicCourses). Cached for an hour.
import { NextResponse } from "next/server";
import { formatNaira, getPublicCourses, type CourseType } from "@/lib/public-courses";
import { BUNDLE_PRICES_NGN } from "@/lib/payments";

export const revalidate = 3600;

export type PopupCourse = {
  slug: string;
  title: string;
  type: CourseType;
  trackName: string;
  shortDescription: string;
  fullDescription: string;
  outcomes: string[];
  modules: string[];
  level: string | null;
  duration: string | null;
  priceLabel: string; // short, for the card
  priceNote: string; // one line, for the modal
  tiers: { name: string; price: string; note: string }[] | null;
  signupHref: string;
};

// Showcase order: career tracks first, then packages, then free courses.
const ORDER: Record<CourseType, number> = { main: 0, prep: 1, business: 2, free: 3 };

export async function GET() {
  const courses = await getPublicCourses();

  const list: PopupCourse[] = courses
    .map((c) => {
      let priceLabel = "Free";
      let priceNote = "Free. Create a free account to start.";
      let tiers: PopupCourse["tiers"] = null;

      if (c.type === "prep" || c.type === "business") {
        const p = formatNaira(BUNDLE_PRICES_NGN[c.type]);
        priceLabel = `${p} package`;
        priceNote = `${p} one-time payment unlocks every ${c.track.shortName} course.`;
      } else if (c.type === "main" && c.tierPrices) {
        priceLabel = `From ${formatNaira(c.tierPrices.basic)}`;
        priceNote = "Pay for the tier you want. Upgrade any time.";
        tiers = [
          { name: "Basic", price: formatNaira(c.tierPrices.basic), note: "Modules 1–2" },
          { name: "Standard", price: formatNaira(c.tierPrices.standard), note: "Modules 1–4" },
          { name: "Advance", price: formatNaira(c.tierPrices.advance), note: "All 7 modules" },
        ].filter((t) => t.price !== formatNaira(0));
      }

      return {
        slug: c.slug,
        title: c.shortTitle || c.title,
        type: c.type,
        trackName: c.track.shortName,
        shortDescription: c.shortDescription.replace(/^description:\s*/i, ""),
        fullDescription: c.fullDescription.replace(/^description:\s*/i, "").slice(0, 1200),
        outcomes: c.outcomes.slice(0, 8),
        modules: c.modules.map((m) => m.title).filter(Boolean).slice(0, 10),
        level: c.level,
        duration: c.duration,
        priceLabel,
        priceNote,
        tiers,
        signupHref: c.track.signupHref,
      };
    })
    .sort((a, b) => ORDER[a.type] - ORDER[b.type]);

  return NextResponse.json({ courses: list });
}
