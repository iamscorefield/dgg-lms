import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// /robots.txt. Login, signup, pending-approval and certificate result pages
// are NOT blocked here on purpose: they carry a noindex tag, and Google has to
// be allowed to crawl a page to see that tag and drop it from results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/admin", "/api/", "/auth/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
