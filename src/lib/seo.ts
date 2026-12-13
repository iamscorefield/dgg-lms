import type { Metadata } from "next";

export const SITE_URL = "https://learning.dglobalgrowthfield.com";
export const SITE_NAME = "DGG Academy";
export const PARENT_ORG = "D-Global Growthfield Limited";
export const LINKEDIN_URL = "https://www.linkedin.com/showcase/dgg-academy";
export const PARENT_SITE_URL = "https://www.dglobalgrowthfield.com";
export const NEXUSHUB_URL = "https://nexushub.dglobalgrowthfield.com";
export const OG_IMAGE_ALT =
  "DGG Academy: online tech and business courses in Nigeria, by D-Global Growthfield Limited";

/**
 * Metadata for a public, indexable page: unique title + description,
 * canonical URL, Open Graph and Twitter card. The 1200x627 preview image
 * comes from app/opengraph-image.tsx (inherited by every route).
 */
export function publicPageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_NG",
      type: "website",
      // A page's own openGraph replaces the inherited one, so name the
      // branded image (app/opengraph-image.tsx) explicitly.
      images: [{ url: "/opengraph-image", width: 1200, height: 627, alt: OG_IMAGE_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: "/twitter-image", alt: OG_IMAGE_ALT }],
    },
  };
}

/** Metadata for private / personal pages that must stay out of Google. */
export const NOINDEX: Metadata["robots"] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};
