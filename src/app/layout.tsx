import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LayoutShell } from "./LayoutShell";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const inter = Inter({ subsets: ["latin"] });

// Site-wide defaults. Public pages override title/description/canonical via
// publicPageMeta() in src/lib/seo.ts; private pages set robots noindex.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    "DGG Academy offers practical online tech and business courses in Nigeria: free foundation courses, prep and business packages, and job-ready career tracks.",
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_NG",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

// Runs before first paint: flags embedded views (?embed=1 / ?modal=1) so the
// site header/footer are hidden by CSS without a flash (see LayoutShell).
const EMBED_FLAG_SCRIPT =
  "try{if(/[?&](embed|modal)=1(&|$)/.test(location.search))document.documentElement.setAttribute('data-embed','1')}catch(e){}";

// Dark mode (dashboards only): the switch in DashboardHeader saves "dgg-theme";
// set before first paint so there is no white flash. LayoutShell keeps it in step.
const THEME_SCRIPT =
  "try{if(localStorage.getItem('dgg-theme')==='dark'&&/^\\/(dashboard|family)/.test(location.pathname))document.documentElement.classList.add('dark')}catch(e){}";

// Google Consent Mode v2: everything denied until the visitor accepts on the
// cookie banner. gtag.js itself is only loaded after consent (src/lib/analytics.ts).
const CONSENT_DEFAULT_SCRIPT =
  "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;" +
  "gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <head>
                <script dangerouslySetInnerHTML={{ __html: EMBED_FLAG_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}
