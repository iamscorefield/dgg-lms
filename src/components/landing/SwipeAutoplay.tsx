"use client";
// Makes the landing page's swipe rows (.dgg-swipe / .dgg-swipe-lg) move by
// themselves on phones and tablets. Each row picks its own motion with
// data-swipe="…":
//   next      – slides card by card, new cards come in from the right
//   prev      – starts at the end and slides back, cards come in from the left
//   drift     – slow non-stop glide, then eases back to the start
//   spotlight – card by card, the current card is full size, the rest dim
//   pop       – cards appear one after another, then it slides like "next"
// Touching a row pauses it for a few seconds. Nothing moves on desktop
// (the rows are normal grids there) or for people who prefer reduced motion.
import { useEffect } from "react";

type Mode = "next" | "prev" | "drift" | "spotlight" | "pop";

const STEP_MS: Record<Mode, number> = { next: 3600, prev: 3800, drift: 0, spotlight: 3200, pop: 3400 };
const PAUSE_AFTER_TOUCH_MS = 6000;

function isSwiping(el: HTMLElement) {
  return getComputedStyle(el).display === "flex" && el.scrollWidth > el.clientWidth + 4;
}

function setup(el: HTMLElement, reduced: boolean): () => void {
  const mode = (el.dataset.swipe as Mode) || "next";
  const cards = () => Array.from(el.children) as HTMLElement[];
  let active = 0;
  let pausedUntil = 0;
  let visible = false;
  let timer: number | undefined;
  let raf: number | undefined;
  let started = false;
  let driftPos = 0;

  // Dots under the row.
  const dots = document.createElement("div");
  dots.className = "dgg-swipe-dots";
  dots.setAttribute("aria-hidden", "true");
  el.after(dots);
  const drawDots = () => {
    const n = cards().length;
    if (dots.childElementCount !== n) {
      dots.replaceChildren(
        ...Array.from({ length: n }, (_, i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.tabIndex = -1;
          b.addEventListener("click", () => {
            pausedUntil = Date.now() + PAUSE_AFTER_TOUCH_MS;
            go(i);
          });
          return b;
        }),
      );
    }
    Array.from(dots.children).forEach((d, i) => d.classList.toggle("on", i === active));
  };

  const markActive = () => {
    cards().forEach((c, i) => c.classList.toggle("is-active", i === active));
    drawDots();
  };

  const go = (i: number) => {
    const list = cards();
    if (!list.length) return;
    active = (i + list.length) % list.length;
    const c = list[active];
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: "smooth" });
    markActive();
  };

  // Keep the active card in step when the visitor swipes by hand.
  const onScroll = () => {
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    cards().forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best !== active) { active = best; markActive(); }
  };

  const pause = () => {
    pausedUntil = Date.now() + PAUSE_AFTER_TOUCH_MS;
    if (mode === "drift") el.classList.remove("is-drifting");
  };

  const tick = () => {
    if (!visible || Date.now() < pausedUntil || !isSwiping(el)) return;
    go(mode === "prev" ? active - 1 : active + 1);
  };

  const drift = () => {
    raf = requestAnimationFrame(drift);
    if (!visible || Date.now() < pausedUntil || !isSwiping(el)) return;
    if (!el.classList.contains("is-drifting")) {
      el.classList.add("is-drifting");
      driftPos = el.scrollLeft;
    }
    const max = el.scrollWidth - el.clientWidth;
    if (el.scrollLeft >= max - 1) {
      el.classList.remove("is-drifting");
      pausedUntil = Date.now() + 1500;
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    driftPos += 0.5;
    el.scrollLeft = driftPos;
  };

  let revealed = false;
  const reveal = () => {
    if (revealed || mode !== "pop") return;
    revealed = true;
    cards().forEach((c, i) => (c.style.transitionDelay = `${i * 220}ms`));
    requestAnimationFrame(() => el.classList.add("is-revealed"));
    window.setTimeout(() => cards().forEach((c) => (c.style.transitionDelay = "")), cards().length * 220 + 700);
  };

  const start = () => {
    if (started || !isSwiping(el)) return;
    started = true;
    if (mode === "prev") {
      // Begin at the last card so cards come in from the left.
      active = cards().length - 1;
      const c = cards()[active];
      if (c) el.scrollLeft = c.offsetLeft;
    }
    markActive();
    if (reduced) return;
    if (mode === "drift") raf = requestAnimationFrame(drift);
    else timer = window.setInterval(tick, STEP_MS[mode]);
  };


  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) { reveal(); start(); }
    },
    { threshold: 0.35 },
  );
  io.observe(el);

  const onResize = () => {
    const on = isSwiping(el);
    dots.hidden = !on;
    // Motion styles only while the row really is a swipe row (not on desktop grids).
    el.classList.toggle(`dgg-swipe-${mode}`, on);
    if (mode === "pop") el.classList.toggle("dgg-pop-armed", on && !reduced);
    if (on && visible) start();
  };
  onResize();

  el.addEventListener("scroll", onScroll, { passive: true });
  el.addEventListener("touchstart", pause, { passive: true });
  el.addEventListener("pointerdown", pause);
  el.addEventListener("wheel", pause, { passive: true });
  window.addEventListener("resize", onResize);

  return () => {
    io.disconnect();
    if (timer) clearInterval(timer);
    if (raf) cancelAnimationFrame(raf);
    el.removeEventListener("scroll", onScroll);
    el.removeEventListener("touchstart", pause);
    el.removeEventListener("pointerdown", pause);
    el.removeEventListener("wheel", pause);
    window.removeEventListener("resize", onResize);
    dots.remove();
    el.classList.remove(`dgg-swipe-${mode}`, "dgg-pop-armed", "is-revealed", "is-drifting");
    delete el.dataset.swipeReady;
  };
}

export default function SwipeAutoplay() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = new Map<HTMLElement, () => void>();
    const scan = () => {
      // Rows can be re-rendered (e.g. the course tabs), so pick up new ones and drop old ones.
      for (const [el, stop] of cleanups) {
        if (!el.isConnected) { stop(); cleanups.delete(el); }
      }
      document.querySelectorAll<HTMLElement>("[data-swipe]").forEach((el) => {
        if (el.dataset.swipeReady) return;
        el.dataset.swipeReady = "1";
        cleanups.set(el, setup(el, reduced));
      });
    };
    scan();
    let pending: number | undefined;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = window.setTimeout(() => { pending = undefined; scan(); }, 300);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      if (pending) clearTimeout(pending);
      cleanups.forEach((stop) => stop());
    };
  }, []);
  return null;
}
