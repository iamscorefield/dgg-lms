"use client";

// Navbar course search. Suggests matching courses as you type and takes the
// visitor straight to the course page (/courses/<slug>), never to sign-up.
// Courses come from /api/popup-courses (published, adult courses only).

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";

export type SearchCourse = {
  slug: string;
  title: string;
  trackName: string;
  shortDescription: string;
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Common ways people phrase what they want, mapped to words in our titles.
const ALIASES: Record<string, string> = {
  web: "software",
  coding: "software",
  programming: "software",
  developer: "software",
  frontend: "software",
  backend: "software",
  ux: "ui ux",
  va: "virtual assistant",
  assistant: "virtual assistant",
  security: "cyber security",
  hacking: "cyber security",
  cac: "registration",
  ecommerce: "e commerce",
  shop: "e commerce",
  pm: "project management",
};

export function rankCourses(courses: SearchCourse[], query: string): SearchCourse[] {
  const q = norm(query);
  if (!q) return [];
  const tokens = q.split(" ").filter((t) => t.length >= 2 || /\d/.test(t));
  if (tokens.length === 0) return [];

  const scored = courses.map((c) => {
    const title = norm(c.title);
    const rest = norm(`${c.trackName} ${c.shortDescription}`);
    const titleWords = title.split(" ");
    let score = title.includes(q) ? 100 : 0;
    let matchedAll = true;
    for (const t of tokens) {
      const alias = ALIASES[t];
      if (titleWords.some((w) => w.startsWith(t))) score += 12;
      else if (title.includes(t)) score += 8;
      else if (alias && title.includes(alias)) score += 7;
      else if (rest.includes(t) || (alias && rest.includes(alias))) score += 2;
      else matchedAll = false;
    }
    return { c, score: matchedAll ? score : 0 };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.c.title.localeCompare(b.c.title))
    .map((s) => s.c);
}

export default function CourseSearch({
  courses,
  placeholder,
  variant,
}: {
  courses: SearchCourse[];
  placeholder: string;
  variant: "desktop" | "mobile";
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLFormElement>(null);
  const listId = useId();

  const results = useMemo(() => rankCourses(courses, query).slice(0, 6), [courses, query]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const go = (slug: string) => {
    setOpen(false);
    setQuery("");
    router.push(`/courses/${slug}`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const pick = results[active] ?? results[0];
    if (pick) go(pick.slug);
    else setOpen(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const desktop = variant === "desktop";
  const showPanel = open && query.trim().length > 0;

  return (
    <form
      ref={boxRef}
      onSubmit={onSubmit}
      role="search"
      className={desktop ? "hidden md:flex flex-1 relative items-center ml-2 max-w-xs" : "relative flex items-center w-full"}
    >
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label="Search courses"
        aria-autocomplete="list"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        autoComplete="off"
        className={
          desktop
            ? "w-full pl-4 pr-12 py-1.5 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 font-medium border border-slate-200 rounded-full focus:outline-none focus:bg-white focus:border-[#512d7c] focus:ring-1 focus:ring-[#512d7c] transition-all"
            : "w-full pl-4 pr-12 py-1.5 bg-slate-50 text-xs text-slate-800 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#512d7c]"
        }
      />
      <button
        type="submit"
        aria-label="Search"
        className={
          desktop
            ? "absolute right-1 p-1 bg-[#512d7c] hover:bg-[#3b215c] text-white rounded-full border-0 flex items-center justify-center cursor-pointer"
            : "absolute right-1.5 p-1 bg-[#512d7c] text-white rounded-lg border-0 flex items-center justify-center"
        }
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          className={`absolute left-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ${
            desktop ? "w-[22rem]" : "w-full"
          }`}
        >
          {results.length > 0 ? (
            results.map((c, i) => (
              <button
                key={c.slug}
                type="button"
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.slug)}
                className={`block w-full border-0 px-4 py-2.5 text-left cursor-pointer ${
                  i === active ? "bg-purple-50" : "bg-white"
                }`}
              >
                <span className="block text-xs font-bold text-slate-800">{c.title}</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#512d7c]/70">
                  {c.trackName}
                </span>
              </button>
            ))
          ) : courses.length === 0 ? (
            <p className="px-4 py-3 text-xs text-slate-500">Loading courses…</p>
          ) : (
            <p className="px-4 py-3 text-xs text-slate-500">
              No course matches “{query.trim()}”. Try words like design, data, marketing or business.
            </p>
          )}
        </div>
      )}
    </form>
  );
}
