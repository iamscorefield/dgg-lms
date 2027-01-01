"use client";

// The bell in the dashboard top bar: a red number for everything unread, the latest
// alerts, and a switch for pop-ups on this device. New alerts also show on the page
// as they arrive, and opening the page an alert is about marks it as read.
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { Bell } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import type { Tables } from "@/lib/database.types";
import { countLabel, pushState, turnOffPush, turnOnPush, type PushState } from "@/lib/push";
import { onScreen, readAlerts, refreshUnread, unreadTotal, useUnread } from "@/lib/unread";
import { ALERT_HELP } from "@/components/AlertsBar";

type Alert = Pick<Tables<"alerts">, "id" | "title" | "body" | "link" | "created_at" | "read_at">;

// A full page load, so a chat or message opens even when its page is already showing.
const go = (link: string) => window.location.assign(link);

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 24 * 60) return `${Math.floor(mins / 60)} hr ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
}

export default function AlertsBell() {
  const pathname = usePathname() ?? "";
  const [supabase] = useState(() => createBrowser());
  const unread = useUnread();
  const total = unreadTotal(unread);
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Alert[] | null>(null);
  const [device, setDevice] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  async function load() {
    const { data } = await supabase
      .from("alerts")
      .select("id, title, body, link, created_at, read_at")
      .order("created_at", { ascending: false })
      .limit(20);
    setList(data ?? []);
  }

  // New alerts, as they happen.
  const arrived = useEffectEvent((a: Alert) => {
    refreshUnread();
    if (open) void load();
    const [page, query] = a.link.split("?");
    const showing = query ? query === `chat=${onScreen.chat}` : page === pathname;
    if (showing && document.visibilityState === "visible") return;
    toast(
      (t) => (
        <button
          type="button"
          onClick={() => {
            toast.dismiss(t.id);
            go(a.link);
          }}
          className="cursor-pointer border-0 bg-transparent p-0 text-left"
        >
          <span className="block text-sm font-bold text-[#512d7c]">{a.title}</span>
          {a.body && <span className="line-clamp-2 block text-xs text-slate-600">{a.body}</span>}
        </button>
      ),
      { id: a.id, duration: 8000, icon: "🔔" }
    );
  });

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let live = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!live || !data.user) return;
      channel = supabase
        .channel(`alerts-${data.user.id}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "alerts", filter: `user_id=eq.${data.user.id}` },
          (p) => arrived(p.new as Alert)
        )
        .subscribe();
    });
    return () => {
      live = false;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Looking at the page an alert is about counts as reading it. Messages and tutor
  // chat are read only when the conversation itself is opened.
  const readHere = useEffectEvent(() => void readAlerts(pathname));
  useEffect(() => {
    if (unread[pathname] && !pathname.endsWith("/messages") && document.visibilityState === "visible") readHere();
  }, [unread, pathname]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, [open]);

  function toggle() {
    if (!open) {
      void load();
      void pushState().then(setDevice).catch(() => {});
    }
    setOpen(!open);
  }

  async function switchDevice() {
    setBusy(true);
    try {
      if (device === "on") {
        await turnOffPush();
        setDevice("off");
      } else setDevice(await turnOnPush());
    } catch {
      toast.error("Pop-ups could not be changed here. Please try again in a moment.");
    }
    setBusy(false);
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        title="Alerts"
        aria-label={total ? `Alerts, ${total} unread` : "Alerts"}
        className="relative rounded-xl border border-slate-200 bg-slate-50 p-1.5 sm:p-2 text-[#512d7c] hover:border-[#512d7c] cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {total > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black leading-none text-white">
            {countLabel(total)}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Alerts"
          className="fixed left-3 right-3 top-[calc(var(--dash-header-h,64px)+4px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <p className="text-sm font-black text-[#512d7c]">Alerts</p>
            {list?.some((a) => !a.read_at) && (
              <button
                type="button"
                onClick={async () => {
                  await readAlerts();
                  await load();
                }}
                className="cursor-pointer border-0 bg-transparent p-0 text-xs font-bold text-[#512d7c] underline"
              >
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-[55vh] divide-y divide-slate-100 overflow-y-auto">
            {list === null ? (
              <li className="p-4 text-sm text-slate-500">Loading...</li>
            ) : list.length === 0 ? (
              <li className="p-6 text-center text-sm text-slate-500">
                {total ? "You have unread messages. Open Messages in the menu to read them." : "Nothing new yet."}
              </li>
            ) : (
              list.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => go(a.link)}
                    className="flex w-full cursor-pointer items-start gap-2 border-0 bg-transparent px-4 py-3 text-left hover:bg-slate-50"
                  >
                    <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.read_at ? "bg-transparent" : "bg-red-600"}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm text-slate-800 ${a.read_at ? "font-medium" : "font-bold"}`}>
                        {!a.read_at && <span className="sr-only">Unread: </span>}
                        {a.title}
                      </span>
                      {a.body && <span className="line-clamp-2 block break-words text-xs text-slate-600">{a.body}</span>}
                      <span className="mt-0.5 block text-[11px] text-slate-500">{ago(a.created_at)}</span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
          {device && device !== "unsupported" && device !== "not-configured" && (
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
              {device === "on" || device === "off" ? (
                <>
                  <span>Pop-ups on this device</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={device === "on"}
                    aria-label="Pop-ups on this device"
                    disabled={busy}
                    onClick={switchDevice}
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 p-0 transition-colors disabled:opacity-60 ${device === "on" ? "bg-emerald-600" : "bg-slate-400"}`}
                  >
                    <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#ffffff] transition-transform ${device === "on" ? "translate-x-5" : ""}`} />
                  </button>
                </>
              ) : (
                <span>{ALERT_HELP[device]}</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
