"use client";
// Makes the landing page's card rows (.dgg-swipe / .dgg-swipe-lg) drift
// non-stop on phones and tablets, each in its own way. Pick with
// data-swipe="<direction> [effect]":
//   direction: left (moves right→left) · right (left→right)
//              up (bottom→top) · down (top→bottom, a vertical ticker)
//   effect:    tilt (3D turn as cards pass) · wave (cards bob as they glide)
// The cards are copied once so the loop never jumps. Touching a row pauses it
// only while a finger or mouse is on it (you can swipe it by hand); it drifts
// again the moment you let go or move away. Nothing moves on desktop (the
// rows are normal grids there) or for people who prefer reduced motion.
import { useEffect } from "react";

const SPEED_PX_PER_SEC = { h: 34, v: 26 };
const WHEEL_PAUSE_MS = 600;

function isMobileRow(el: HTMLElement) {
  return getComputedStyle(el).display === "flex";
}

function setup(el: HTMLElement): () => void {
  const [dir = "left", effect = ""] = (el.dataset.swipe || "left").split(/\s+/);
  const vertical = dir === "up" || dir === "down";
  const forward = dir === "left" || dir === "up"; // content moves towards the start
  let clones: HTMLElement[] = [];
  let pos = 0;
  let last = 0;
  let pausedUntil = 0;
  let holding = false;
  let visible = false;
  let raf = 0;
  let active = false;

  const originals = () => Array.from(el.children).filter((c) => !(c as HTMLElement).dataset.clone) as HTMLElement[];

  // Clicking a copy clicks the matching real card (so buttons with JS handlers still work).
  const onCloneClick = (e: Event) => {
    const clone = (e.target as HTMLElement).closest<HTMLElement>("[data-clone]");
    if (!clone) return;
    const path: number[] = [];
    let node = e.target as HTMLElement;
    while (node !== clone) {
      const parent = node.parentElement!;
      path.unshift(Array.prototype.indexOf.call(parent.children, node));
      node = parent;
    }
    let target: Element | undefined = originals()[Number(clone.dataset.clone) - 1];
    for (const i of path) target = target?.children[i];
    if (target && !(target instanceof HTMLAnchorElement)) {
      e.preventDefault();
      (target as HTMLElement).click();
    }
  };

  const removeClones = () => {
    clones.forEach((c) => c.remove());
    clones = [];
    originals().forEach((c) => (c.style.transform = ""));
  };

  const addClones = () => {
    removeClones();
    clones = originals().map((c, i) => {
      const copy = c.cloneNode(true) as HTMLElement;
      copy.dataset.clone = String(i + 1);
      copy.setAttribute("aria-hidden", "true");
      copy.querySelectorAll<HTMLElement>("a, button, input, select, textarea, [tabindex]").forEach((f) => (f.tabIndex = -1));
      el.appendChild(copy);
      return copy;
    });
  };

  // Length of one full set of cards (originals), so we can wrap seamlessly.
  const loopLength = () => {
    const first = originals()[0];
    const firstClone = clones[0];
    if (!first || !firstClone) return 0;
    return vertical ? firstClone.offsetTop - first.offsetTop : firstClone.offsetLeft - first.offsetLeft;
  };

  const getScroll = () => (vertical ? el.scrollTop : el.scrollLeft);
  const setScroll = (v: number) => {
    if (vertical) el.scrollTop = v;
    else el.scrollLeft = v;
  };

  const paintEffect = (now: number) => {
    if (!effect) return;
    const view = vertical ? el.clientHeight : el.clientWidth;
    const mid = getScroll() + view / 2;
    for (const c of [...originals(), ...clones]) {
      const centre = vertical ? c.offsetTop + c.offsetHeight / 2 : c.offsetLeft + c.offsetWidth / 2;
      const d = Math.max(-1, Math.min(1, (centre - mid) / view)); // -1 … 1 across the row
      if (effect === "tilt") {
        c.style.transform = `perspective(900px) rotateY(${(-d * 28).toFixed(2)}deg) scale(${(1 - Math.abs(d) * 0.1).toFixed(3)})`;
      } else if (effect === "wave") {
        c.style.transform = `translateY(${(Math.sin(now / 650 + centre / 140) * 9).toFixed(2)}px)`;
      }
    }
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    if (!active || !visible) return;
    const L = loopLength();
    if (L <= 0) return;
    if (holding || now < pausedUntil) {
      pos = getScroll(); // follow the visitor's own swipe
      paintEffect(now);
      return;
    }
    const step = ((vertical ? SPEED_PX_PER_SEC.v : SPEED_PX_PER_SEC.h) * dt) / 1000;
    pos += forward ? step : -step;
    if (pos >= L) pos -= L;
    if (pos < 0) pos += L;
    setScroll(pos);
    paintEffect(now);
  };

  const enable = () => {
    if (active) return;
    active = true;
    el.classList.add("dgg-drifting");
    if (vertical) el.classList.add("dgg-drift-v");
    addClones();
    // Rows that move towards the end start one set in, so the loop has room both ways.
    requestAnimationFrame(() => {
      pos = forward ? 0 : loopLength();
      setScroll(pos);
    });
  };

  const disable = () => {
    if (!active) return;
    active = false;
    el.classList.remove("dgg-drifting", "dgg-drift-v");
    removeClones();
    setScroll(0);
  };

  const check = () => (isMobileRow(el) ? enable() : disable());

  // Stop while touched/pressed/hovered; carry on straight away when released.
  const hold = () => {
    holding = true;
  };
  const release = () => {
    holding = false;
    pos = getScroll();
  };
  const wheel = () => {
    pausedUntil = performance.now() + WHEEL_PAUSE_MS;
  };

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.15 });
  io.observe(el);

  // If React re-renders the row (e.g. course tabs), copy the new cards.
  // Our own copies coming and going are ignored, so this can never loop.
  const isClone = (n: Node) => n instanceof HTMLElement && !!n.dataset.clone;
  const mo = new MutationObserver((records) => {
    if (!active) return;
    const real = records.some((r) => [...r.addedNodes, ...r.removedNodes].some((n) => !isClone(n)));
    if (real) addClones();
  });
  mo.observe(el, { childList: true });

  check();
  raf = requestAnimationFrame(frame);
  window.addEventListener("resize", check);
  const holdEvents = ["touchstart", "pointerdown"] as const;
  const releaseEvents = ["touchend", "touchcancel", "pointerup"] as const;
  // Hovering pauses only for a real mouse (phones fake a hover on tap that never ends).
  const hoverIn = (e: PointerEvent) => {
    if (e.pointerType === "mouse") hold();
  };
  const hoverOut = (e: PointerEvent) => {
    if (e.pointerType === "mouse") release();
  };
  el.addEventListener("pointerenter", hoverIn);
  el.addEventListener("pointerleave", hoverOut);
  holdEvents.forEach((t) => el.addEventListener(t, hold, { passive: true }));
  releaseEvents.forEach((t) => el.addEventListener(t, release, { passive: true }));
  window.addEventListener("pointerup", release, { passive: true });
  el.addEventListener("wheel", wheel, { passive: true });
  el.addEventListener("click", onCloneClick);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    mo.disconnect();
    window.removeEventListener("resize", check);
    holdEvents.forEach((t) => el.removeEventListener(t, hold));
    releaseEvents.forEach((t) => el.removeEventListener(t, release));
    window.removeEventListener("pointerup", release);
    el.removeEventListener("pointerenter", hoverIn);
    el.removeEventListener("pointerleave", hoverOut);
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("click", onCloneClick);
    disable();
    delete el.dataset.swipeReady;
  };
}

export default function SwipeAutoplay() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups = new Map<HTMLElement, () => void>();
    const scan = () => {
      for (const [el, stop] of cleanups) {
        if (!el.isConnected) {
          stop();
          cleanups.delete(el);
        }
      }
      document.querySelectorAll<HTMLElement>("[data-swipe]").forEach((el) => {
        if (el.dataset.swipeReady) return;
        el.dataset.swipeReady = "1";
        cleanups.set(el, setup(el));
      });
    };
    scan();
    let pending: number | undefined;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = window.setTimeout(() => {
        pending = undefined;
        scan();
      }, 400);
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
