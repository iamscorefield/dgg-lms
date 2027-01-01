// One shared set of unread numbers for the bell, the menu, the tutor chat, the browser
// tab and the app icon: { "/dashboard/student/messages": 2, "chat": 1, ... }
import { useSyncExternalStore } from "react";
import { createBrowser } from "@/lib/supabase-client";
import { closePopups, showCount } from "@/lib/push";

export type Unread = Record<string, number>;

const NONE: Unread = {};
const CHANGED = "dgg-unread-changed";
let counts = NONE;
let stop: (() => void) | null = null;
let asked = 0;
const listeners = new Set<() => void>();

export const unreadTotal = (u: Unread) => Object.values(u).reduce((a, b) => a + b, 0);

/** The person whose chat is open on screen, so their new messages don't also pop up. */
export const onScreen = { chat: null as string | null };

/** Marks the bell's alerts for a page (or a chat link) as read; all of them without a link. */
export async function readAlerts(link?: string) {
  await createBrowser().rpc("read_my_alerts", link ? { p_link: link } : {});
  // Mail pop-ups stay until their own message is opened or all is read: they share one page.
  // A chat pop-up goes when that chat is opened, not when the page behind it is.
  closePopups((url) => !link || (!/\/messages$/.test(link) && (url === link || (!url.includes("?chat=") && url.split("?")[0] === link))));
  refreshUnread();
}

/** Call after something was read or arrived. */
export const refreshUnread = () => window.dispatchEvent(new Event(CHANGED));

async function load() {
  const mine = ++asked;
  const { data, error } = await createBrowser().rpc("my_unread");
  if (error || mine !== asked || !stop) return;
  // A new object each time, so a page that came back into view checks again.
  counts = (data ?? NONE) as Unread;
  showCount(unreadTotal(counts));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!stop) {
    const again = () => void load();
    const id = setInterval(again, 60_000);
    window.addEventListener(CHANGED, again);
    window.addEventListener("focus", again);
    stop = () => {
      clearInterval(id);
      window.removeEventListener(CHANGED, again);
      window.removeEventListener("focus", again);
      stop = null;
      counts = NONE;
    };
    void load();
  }
  return () => {
    listeners.delete(l);
    if (!listeners.size) stop?.();
  };
}

export const useUnread = () => useSyncExternalStore(subscribe, () => counts, () => NONE);
