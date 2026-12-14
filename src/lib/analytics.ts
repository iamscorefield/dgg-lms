// src/lib/analytics.ts
// Google Analytics 4 for the LMS (client side only).
//
// Privacy rules (Nigeria Data Protection Act):
// - Nothing is sent and the GA script is not even loaded until the visitor
//   clicks "Accept" on the cookie banner (Consent Mode v2, all denied by default).
// - Never pass names, emails, phone numbers, IDs, answers or typed text as
//   event parameters. Only fixed labels such as course titles and tracks.
// - URLs are cleaned before sending: query strings dropped except utm_*, the
//   #fragment dropped (login tokens live there), IDs in paths replaced.
//
// Analytics is separate from the app: every function here is fire-and-forget
// and never throws, so it can't break a page, payment or email.

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const SITE = "lms";

const CONSENT_KEY = "dgg_analytics_consent"; // "granted" | "denied"
const DEBUG_KEY = "dgg_ga_debug";
export const CONSENT_EVENT = "dgg:consent-changed";
export const OPEN_SETTINGS_EVENT = "dgg:open-cookie-settings";

type Gtag = (...args: unknown[]) => void;
type GaWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

export type ConsentChoice = "granted" | "denied" | null;

export function getConsent(): ConsentChoice {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(choice: "granted" | "denied") {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Private mode / storage blocked: the choice lasts for this page only.
  }
  const gtag = (window as GaWindow).gtag;
  gtag?.("consent", "update", { analytics_storage: choice });
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

function isDebug(): boolean {
  try {
    if (/[?&]debug_mode=true(&|$)/.test(window.location.search)) {
      window.sessionStorage.setItem(DEBUG_KEY, "1");
    }
    return window.sessionStorage.getItem(DEBUG_KEY) === "1";
  } catch {
    return false;
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Path with personal identifiers replaced by placeholders. */
export function cleanPath(pathname: string): string {
  const parts = pathname.split("/").map((seg, i, all) => {
    const prev = all[i - 1];
    if (!seg) return seg;
    // Certificate result pages: the certificate number identifies a person.
    if (prev === "verify" && i === 2) return "[id]";
    // Admin pages about one student / tutor.
    if (prev === "students" || prev === "tutors" || prev === "studentId" || prev === "tutorId") {
      if (all[1] === "dashboard" && all[2] === "admin") return "[id]";
    }
    if (UUID_RE.test(seg)) return "[id]";
    if (seg.includes("@") || decodeURIComponentSafe(seg).includes("@")) return "[redacted]";
    return seg;
  });
  return parts.join("/") || "/";
}

function decodeURIComponentSafe(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Full URL for GA: origin + cleaned path + only utm_* query parameters. */
export function cleanLocation(href: string = window.location.href): string {
  try {
    const url = new URL(href);
    const keep = new URLSearchParams();
    url.searchParams.forEach((value, key) => {
      if (key.toLowerCase().startsWith("utm_")) keep.append(key, value);
    });
    const qs = keep.toString();
    return `${url.origin}${cleanPath(url.pathname)}${qs ? `?${qs}` : ""}`;
  } catch {
    return "";
  }
}

/** Referrer without query string or fragment (may hold tokens). */
function cleanReferrer(): string {
  try {
    if (!document.referrer) return "";
    const ref = new URL(document.referrer);
    const sameSite = ref.origin === window.location.origin;
    return `${ref.origin}${sameSite ? cleanPath(ref.pathname) : ref.pathname}`;
  } catch {
    return "";
  }
}

let loaded = false;

/** Load gtag.js once, after consent. Safe to call repeatedly. */
export function loadGa() {
  if (loaded || !GA_ID || typeof window === "undefined") return;
  if (getConsent() !== "granted") return;
  loaded = true;

  const w = window as GaWindow;
  w.dataLayer = w.dataLayer || [];
  // The consent default and gtag stub are defined inline in app/layout.tsx;
  // re-define defensively in case that script was blocked.
  w.gtag =
    w.gtag ||
    function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };

  w.gtag("consent", "update", { analytics_storage: "granted" });
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, {
    send_page_view: false, // page_view is sent by hand on every route change
    // No page_location here: a config value would pin every later event to
    // the first page. It is set on each route change and on every event.
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(isDebug() ? { debug_mode: true } : {}),
  });
  w.gtag("set", "user_properties", { site: SITE });
  w.gtag("set", { page_location: cleanLocation(), page_referrer: cleanReferrer() });

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

export type EventParams = Record<string, string | number | boolean | object[] | undefined>;

/** Send a GA4 event (no-op without consent). Never throws. */
export function track(name: string, params: EventParams = {}) {
  try {
    if (typeof window === "undefined" || !GA_ID) return;
    if (getConsent() !== "granted") return;
    loadGa();
    const gtag = (window as GaWindow).gtag;
    if (!gtag) return;
    gtag("event", name.slice(0, 40), {
      page_location: cleanLocation(),
      ...params,
      site: SITE,
      ...(isDebug() ? { debug_mode: true } : {}),
    });
  } catch {
    // analytics must never break the app
  }
}

/** page_view with cleaned location and title. */
export function trackPageView() {
  try {
    if (getConsent() !== "granted") return;
    loadGa();
    const location = cleanLocation();
    const gtag = (window as GaWindow).gtag;
    // Make every later event in this page carry the cleaned URL, not the raw one.
    gtag?.("set", { page_location: location });
    track("page_view", {
      page_location: location,
      page_title: document.title,
    });
  } catch {
    // ignore
  }
}

/** Track label for GA from any of the app's track spellings. */
export function trackLabel(raw: string | null | undefined): string {
  const v = String(raw ?? "").toLowerCase();
  if (v.includes("free")) return "free";
  if (v.includes("prep")) return "prep";
  if (v.includes("business")) return "business";
  return "advanced";
}
