import { sitemapEntries } from "@/lib/sitemap-entries";

// /sitemap.xml: public pages only (never dashboards, lessons or accounts).
export const revalidate = 3600;

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const entries = await sitemapEntries();
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries
      .map(
        (e) =>
          `  <url>\n    <loc>${esc(e.url)}</loc>\n` +
          (e.lastModified ? `    <lastmod>${new Date(e.lastModified).toISOString()}</lastmod>\n` : "") +
          (e.changeFrequency ? `    <changefreq>${e.changeFrequency}</changefreq>\n` : "") +
          (e.priority != null ? `    <priority>${e.priority}</priority>\n` : "") +
          "  </url>"
      )
      .join("\n") +
    "\n</urlset>\n";

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
