"use client";

// Asks people to turn on pop-up alerts for this device. "Not now" hides it for a few days.
import { useState } from "react";
import { BellRing, X } from "lucide-react";
import { useLoadOnMount } from "@/lib/use-load";
import { keepPushOn, turnOnPush, type PushState } from "@/lib/push";

const LATER_KEY = "dgg-alerts-later";
const DAYS = 3;

export const ALERT_HELP: Partial<Record<PushState, string>> = {
  off: "See new messages on this device, even when DGG Academy is closed.",
  blocked: "Alerts are blocked on this device. Tap the icon beside the web address, allow Notifications, then reload the page.",
  "needs-install":
    "To get alerts on iPhone, tap Share, then Add to Home Screen. Open DGG Academy from there and turn alerts on.",
};

export default function AlertsBar() {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useLoadOnMount(async () => {
    const s = await keepPushOn().catch(() => null);
    let later = 0;
    try {
      later = Number(localStorage.getItem(LATER_KEY)) || 0;
    } catch {
      /* private mode */
    }
    if (Date.now() > later) setState(s);
  });

  const help = state && ALERT_HELP[state];
  if (!help) return null;

  function notNow() {
    try {
      localStorage.setItem(LATER_KEY, String(Date.now() + DAYS * 86_400_000));
    } catch {
      /* hides for this visit */
    }
    setState(null);
  }

  async function turnOn() {
    setBusy(true);
    setFailed(false);
    try {
      setState(await turnOnPush());
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-[#f2b42c] bg-amber-50 px-3 py-2 text-xs text-slate-800">
      <BellRing className="h-4 w-4 shrink-0 text-[#512d7c]" aria-hidden />
      <p className="min-w-0 flex-1">
        {failed ? <span role="alert">Alerts could not be turned on here. Please try again in a moment.</span> : help}
      </p>
      {state === "off" && (
        <button
          type="button"
          onClick={turnOn}
          disabled={busy}
          className="shrink-0 cursor-pointer rounded-full border-0 bg-[#512d7c] px-3.5 py-1.5 font-bold text-white hover:bg-[#3d215d] disabled:opacity-60"
        >
          {busy ? "Turning on..." : "Turn on"}
        </button>
      )}
      <button
        type="button"
        onClick={notNow}
        aria-label="Not now"
        title="Not now"
        className="shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-1 text-slate-500 hover:text-slate-800"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
