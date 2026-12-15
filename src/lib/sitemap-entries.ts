import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { TRACKS, getPublicCourses } from "@/lib/public-courses";

// Public page list for /sitemap.xml (served by app/sitemap.xml/route.ts;
// a metadata sitemap.ts would clash with the existing /sitemap HTML page).


export async function sitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: "daily" | "weekly" | "monthly" = "weekly"
  ) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });

  const courses = await getPublicCourses();

  return [
    page("/", 1, "daily"),
    ...TRACKS.map((t) => page(`/tracks/${t.slug}`, 0.9)),
    ...courses.map((c) => page(`/courses/${c.slug}`, 0.8)),
    page("/resources/faq", 0.6, "monthly"),
    page("/resources/certificate-verification", 0.5, "monthly"),
    page("/resources/lms-guide", 0.5, "monthly"),
    page("/resources/seminar-webinar", 0.5, "monthly"),
    page("/resources/radio-program", 0.5, "monthly"),
    page("/contact", 0.4, "monthly"),
    page("/privacy", 0.3, "monthly"),
    page("/terms", 0.3, "monthly"),
    page("/refund-policy", 0.3, "monthly"),
    page("/safeguarding", 0.3, "monthly"),
  ];
}
