// Course search used by the website navbar and the mobile Courses tab (the
// mobile app keeps an identical copy in dgg-lms-mobile/src/lib/course-search.ts).
// Matches a query against course titles, descriptions and the everyday words in
// course-keywords.ts, forgiving plurals ("websites"), word endings ("coding")
// and small typos ("programing", "hakcing").

import { COURSE_KEYWORDS } from "./course-keywords";

export type SearchCourse = {
  /** Course page slug; worked out from the title when missing. */
  slug?: string;
  title: string;
  trackName?: string | null;
  shortDescription?: string | null;
};

/** Same rule as the course page URLs: title before any colon, "&" as "and". */
export function slugify(text: string): string {
  return text
    .split(":")[0]
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Filler words people type around what they want ("how to build a website").
const STOPWORDS = new Set(
  (
    "a an and the to of for in on at by with from my me i im want wanna need how what which where who can " +
    "learn learning course courses class classes training program programme become be get start do make " +
    "best good new online about into skill skills is are it this that"
  ).split(" ")
);

// Light stemming so "websites", "coding", "designer" meet "website", "code", "design".
function stem(w: string): string {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 5 && (w.endsWith("ers") || w.endsWith("ies"))) return w.slice(0, -3);
  if (w.length > 4 && (w.endsWith("er") || w.endsWith("es"))) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s")) return w.slice(0, -1);
  return w;
}

// At most `max` single-character edits apart (catches typos like "programing").
function closeEnough(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Same word with two neighbouring letters swapped ("hakcing" / "hacking"). */
function swappedPair(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const diff: number[] = [];
  for (let i = 0; i < a.length && diff.length <= 2; i++) if (a[i] !== b[i]) diff.push(i);
  return diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
}

/** Does the search word `t` match the word `w`? Typos are only forgiven when `fuzzy`. */
function wordMatches(t: string, w: string, fuzzy: boolean): boolean {
  if (t === w) return true;
  if (t.length <= 2 || w.length <= 2) return false; // short words (ai, ui, 3d) only match exactly
  // Prefixes: "prog" -> "programming", "website" -> "web"; but not "app" -> "applied".
  if (w.startsWith(t) && (t.length >= 4 || t.length / w.length >= 0.75)) return true;
  if (t.startsWith(w) && w.length >= 3 && w.length / t.length >= 0.4) return true;
  const st = stem(t);
  const sw = stem(w);
  if (st === sw || st + "e" === sw || sw + "e" === st) return true;
  if (fuzzy && t.length >= 6 && w.length >= 5) return swappedPair(t, w) || closeEnough(t, w, t.length >= 9 ? 2 : 1);
  return false;
}

const stemPhrase = (p: string) => p.split(" ").map(stem).join(" ");

type Indexed<T extends SearchCourse> = {
  c: T;
  title: string;
  titleWords: string[];
  keywords: string[];
  keywordStems: string[];
  keywordWords: string[];
  restWords: string[];
};

function index<T extends SearchCourse>(c: T): Indexed<T> {
  const title = norm(c.title);
  const keywords = (COURSE_KEYWORDS[c.slug || slugify(c.title)] ?? []).map(norm);
  return {
    c,
    title,
    titleWords: title.split(" "),
    keywords,
    keywordStems: keywords.map(stemPhrase),
    keywordWords: [...new Set(keywords.flatMap((k) => k.split(" ")))],
    restWords: [...new Set(norm(`${c.trackName ?? ""} ${c.shortDescription ?? ""}`).split(" "))],
  };
}

export function rankCourses<T extends SearchCourse>(courses: T[], query: string): T[] {
  const q = norm(query);
  if (!q) return [];
  const all = q.split(" ").filter(Boolean);
  const tokens = all.filter((t) => !STOPWORDS.has(t));
  const words = tokens.length > 0 ? tokens : all;
  const phrase = words.join(" ");

  const scored = courses.map(index).map((x) => {
    let score = 0;
    if (x.title.includes(phrase)) score += 100;
    // Exact everyday keyword (plurals too): earlier keywords in a course's list count more.
    const at = x.keywordStems.indexOf(stemPhrase(phrase));
    if (at >= 0) score += Math.max(40 - at, 20);
    else if (phrase.length >= 6) {
      const near = x.keywords.findIndex((k) => closeEnough(phrase, k, 2));
      if (near >= 0) score += Math.max(30 - near, 15);
    }
    else if (phrase.length >= 4 && x.keywords.some((k) => k.includes(phrase) || (k.length >= 4 && phrase.includes(k)))) score += 15;
    let matched = 0;
    for (const t of words) {
      if (x.titleWords.some((w) => wordMatches(t, w, true))) score += 12;
      else if (x.keywordWords.some((w) => wordMatches(t, w, true))) score += 9;
      else if (x.restWords.some((w) => wordMatches(t, w, false))) score += 3;
      else continue;
      matched++;
    }
    return { c: x.c, score, matched };
  });

  // Prefer courses matching every word; if none do, show the best partial matches.
  const full = scored.filter((s) => s.matched === words.length && s.score > 0);
  const pool = full.length > 0 ? full : scored.filter((s) => s.matched > 0);
  return pool
    .sort((a, b) => b.matched - a.matched || b.score - a.score || a.c.title.localeCompare(b.c.title))
    .map((s) => s.c);
}
