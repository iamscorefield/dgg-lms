// Pop-up alerts on this device (web push), and the red number on the app icon and browser tab.
import { createBrowser } from "@/lib/supabase-client";

export type PushState = "unsupported" | "needs-install" | "blocked" | "off" | "on" | "not-configured";

// Set when someone turns alerts off on this device, so they don't come back on by themselves.
const OFF_KEY = "dgg-alerts-off";

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

function keyToBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function remember(off: boolean) {
  try {
    if (off) localStorage.setItem(OFF_KEY, "1");
    else localStorage.removeItem(OFF_KEY);
  } catch {
    /* private mode */
  }
}
function wasTurnedOff() {
  try {
    return localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
}

const canPush = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const registration = () => navigator.serviceWorker.getRegistration("/");

async function serverKey(): Promise<string | null> {
  const r = await fetch("/api/push");
  return r.ok ? ((await r.json()) as { key: string | null }).key : null;
}

export async function pushState(): Promise<PushState> {
  if (!canPush()) return isIos() && !isStandalone() ? "needs-install" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const sub = await (await registration())?.pushManager.getSubscription();
  if (sub && Notification.permission === "granted" && !wasTurnedOff()) return "on";
  return (await serverKey()) ? "off" : "not-configured";
}

let connecting: Promise<PushState> | null = null;
function connect() {
  // One at a time: two at once would give this device two addresses, and every alert twice.
  connecting ??= link().finally(() => (connecting = null));
  return connecting;
}

/** Links this device to the person signed in. Permission must already be given. */
async function link(): Promise<PushState> {
  const key = await serverKey();
  if (!key) return "not-configured";
  const reg = (await registration()) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/" }));
  await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(key) }));
  const { endpoint, keys } = sub.toJSON();
  const { error } = await createBrowser().rpc("save_push_subscription", {
    p_endpoint: endpoint ?? "",
    p_p256dh: keys?.p256dh ?? "",
    p_auth: keys?.auth ?? "",
  });
  if (error) throw new Error(error.message);
  return "on";
}

/** Call from a tap: browsers only show their question after one. */
export async function turnOnPush(): Promise<PushState> {
  const answer = await Notification.requestPermission();
  if (answer !== "granted") return answer === "denied" ? "blocked" : "off";
  const s = await connect();
  if (s === "on") {
    remember(false);
    await (await registration())?.showNotification("Alerts are on", {
      body: "This is how new messages will show on this device.",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      tag: "dgg-sample",
    });
  }
  return s;
}

/** On opening the app: people who already said yes are connected without being asked again. */
export async function keepPushOn(): Promise<PushState> {
  const s = await pushState();
  if ((s !== "on" && s !== "off") || Notification.permission !== "granted" || wasTurnedOff()) return s;
  return connect().catch(() => s);
}

async function disconnect() {
  await connecting?.catch(() => {});
  const sub = await (await registration())?.pushManager.getSubscription();
  if (!sub) return;
  await createBrowser().rpc("remove_push_subscription", { p_endpoint: sub.endpoint });
  await sub.unsubscribe();
}

export async function turnOffPush() {
  await disconnect();
  remember(true);
}

/** Signs out, and stops this person's alerts from showing to whoever uses the device next. */
export async function signOut() {
  showCount(0);
  try {
    if (canPush()) await Promise.race([disconnect(), new Promise((r) => setTimeout(r, 3000))]);
  } catch {
    /* sign out anyway */
  }
  await createBrowser().auth.signOut();
}

// ---- the red number ----
type BadgeNavigator = Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
let count = 0;
let logo: HTMLImageElement | null = null;
let watching = false;

export const countLabel = (n: number) => (n > 99 ? "99+" : String(n));

function tabTitle() {
  const plain = document.title.replace(/^\(\d+\+?\) /, "");
  const want = count ? `(${countLabel(count)}) ${plain}` : plain;
  if (document.title !== want) document.title = want;
}

function tabIcon() {
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
  for (const l of links) l.dataset.plain ??= l.href;
  if (!count) {
    for (const l of links) if (l.href !== l.dataset.plain) l.href = l.dataset.plain!;
    return;
  }
  if (!links.length) return;
  const draw = () => {
    const c = document.createElement("canvas");
    const x = c.getContext("2d");
    if (!count || !x || !logo) return;
    c.width = c.height = 64;
    x.drawImage(logo, 0, 0, 64, 64);
    const text = count > 9 ? "9+" : String(count);
    const r = 21;
    x.fillStyle = "#dc2626";
    x.beginPath();
    x.arc(64 - r, r, r, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
    x.font = `bold ${text.length > 1 ? 27 : 34}px Arial, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, 64 - r, r + 2);
    const url = c.toDataURL("image/png");
    for (const l of links) l.href = url;
  };
  if (logo?.complete) draw();
  else {
    logo = new Image();
    logo.onload = draw;
    logo.src = "/icons/icon-192.png";
  }
}

/** Takes pop-ups off the device once they are dealt with, so the mark on the app icon goes too. */
export function closePopups(match: (url: string) => boolean) {
  if (!("serviceWorker" in navigator)) return;
  registration()
    .then((r) => r?.getNotifications())
    .then((list) => list?.forEach((x) => x.data?.url && match(x.data.url) && x.close()))
    .catch(() => {});
}

/** Puts the number of unread items on the browser tab and the app icon. */
export function showCount(n: number) {
  count = n;
  tabTitle();
  tabIcon();
  if (!watching) {
    // Next.js rewrites the title when the page changes: put the number back.
    watching = true;
    new MutationObserver(tabTitle).observe(document.head, { childList: true, subtree: true, characterData: true });
  }
  const nav = navigator as BadgeNavigator;
  (n ? nav.setAppBadge?.(n) : nav.clearAppBadge?.())?.catch(() => {});
  // Everything is read, so pop-ups still sitting on the device can go.
  if (!n) closePopups(() => true);
}
