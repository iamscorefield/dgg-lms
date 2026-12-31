"use client";

// "Install the app" card for the profile pages: adds DGG Academy to the phone's
// home screen or the computer's apps, like the DGG Workspace does.
import { useEffect, useState } from "react";
import { Check, Download, Smartphone } from "lucide-react";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true);

export default function InstallAppCard() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [platform] = useState<"ios" | "android" | "desktop">(() => {
    if (typeof navigator === "undefined") return "desktop";
    const ua = navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua) || (ua.includes("Mac") && "ontouchend" in document)) return "ios";
    if (/android/i.test(ua)) return "android";
    return "desktop";
  });

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as InstallPrompt); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setPrompt(null);
  };

  return (
    <div className="rounded-2xl border border-[#512d7c]/15 bg-gradient-to-r from-[#512d7c] to-[#6a3d9e] p-5 text-white shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <Smartphone className="h-6 w-6 text-[#f2b42c]" aria-hidden />
          </span>
          <div>
            <p className="font-bold">Install the DGG Academy app</p>
            <p className="text-xs text-white/80">Open your courses in one tap from your phone or computer, full screen, like any other app.</p>
          </div>
        </div>
        {installed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold"><Check className="h-4 w-4 text-[#f2b42c]" /> Installed</span>
        ) : prompt ? (
          <button type="button" onClick={install} className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#f2b42c] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#33194f] hover:bg-[#f7c95a]">
            <Download className="h-4 w-4" /> Install app
          </button>
        ) : null}
      </div>
      {!installed && !prompt && (
        <p className="mt-3 rounded-xl bg-white/10 p-3 text-xs text-white/90">
          {platform === "ios"
            ? <>On iPhone or iPad: open this site in <b>Safari</b>, tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</>
            : platform === "android"
              ? <>On Android: open the Chrome menu (⋮) and tap <b>Install app</b> or <b>Add to Home screen</b>.</>
              : <>On a computer: in Chrome or Edge, click the install icon at the right of the address bar, or open the menu and choose <b>Install DGG Academy</b>.</>}
        </p>
      )}
    </div>
  );
}
