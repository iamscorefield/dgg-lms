"use client";
// Top bar on every signed-in dashboard (student, teen, parent, tutor, admin):
// name + DGG ID (tap to copy), tags for what they're on (Free, Prep, Business,
// Main · tier, Teen...), the time and date, the weather where they are, and a
// light/dark switch. Weather comes from Open-Meteo in the browser; it uses
// Lagos until the person taps the pin to use their own location (remembered).
import { useCallback, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Copy,
  MapPin,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";

// Pages without the sidebar layout.
const SKIP = [/^\/dashboard\/?$/, /^\/dashboard\/membership\/checkout/, /^\/dashboard\/student\/pending/];

// Admins: shown only as "Admin" with no ID, so nothing about the admin login is ever on screen.
type Who = { name: string; id: string | null; tags: string[] };
type Place = { lat: number; lon: number; name: string };
type Weather = { temp: number; code: number; day: boolean; at: number; place: string };

const LAGOS: Place = { lat: 6.5244, lon: 3.3792, name: "Lagos" };
const PLACE_KEY = "dgg-weather-place";
const WEATHER_KEY = "dgg-weather";
const THEME_KEY = "dgg-theme";

// ---- clock (one tick a minute, nothing on the server) ----
const minute = () => Math.floor(Date.now() / 60000);
function subscribeClock(cb: () => void) {
  const t = setInterval(cb, 5000);
  return () => clearInterval(t);
}

// ---- theme (the <html> "dark" class is the source of truth) ----
function subscribeTheme(cb: () => void) {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => o.disconnect();
}
const isDark = () => document.documentElement.classList.contains("dark");

function weatherIcon(code: number, day: boolean): { Icon: LucideIcon; label: string } {
  if (code === 0) return { Icon: day ? Sun : Moon, label: "Clear" };
  if (code <= 2) return { Icon: CloudSun, label: "Partly cloudy" };
  if (code === 3) return { Icon: Cloud, label: "Cloudy" };
  if (code <= 48) return { Icon: CloudFog, label: "Foggy" };
  if (code <= 57) return { Icon: CloudDrizzle, label: "Drizzle" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { Icon: CloudRain, label: "Rain" };
  if (code <= 77 || code === 85 || code === 86) return { Icon: CloudSnow, label: "Snow" };
  return { Icon: CloudLightning, label: "Thunderstorm" };
}

function readJson<T>(store: Storage, key: string): T | null {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function fetchWeather(place: Place): Promise<Weather | null> {
  const cached = readJson<Weather>(sessionStorage, WEATHER_KEY);
  if (cached && cached.place === place.name && Date.now() - cached.at < 15 * 60 * 1000) return cached;
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`
    );
    if (!res.ok) return null;
    const j = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number; is_day?: number } };
    if (!j.current || typeof j.current.temperature_2m !== "number") return null;
    const w: Weather = {
      temp: Math.round(j.current.temperature_2m),
      code: j.current.weather_code ?? 0,
      day: j.current.is_day !== 0,
      at: Date.now(),
      place: place.name,
    };
    sessionStorage.setItem(WEATHER_KEY, JSON.stringify(w));
    return w;
  } catch {
    return null;
  }
}

const TIER: Record<string, string> = { basic: "Basic", standard: "Standard", advance: "Advance" };

async function loadWho(): Promise<Who | null> {
  const supabase = createBrowser();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const uid = auth.user.id;
  const { data: p } = await supabase.from("profiles").select("full_name, role, tracking_id").eq("id", uid).maybeSingle();
  const role = String(p?.role ?? "");
    if (role === "admin") return { name: "Admin", id: null, tags: ["Admin"] };
  // Never fall back to the email address (it would show part of it on screen).
  let name = p?.full_name || "Welcome";
  const id = `DGG-MN-${p?.tracking_id || uid.slice(0, 8).toUpperCase()}`;
  const tags: string[] = [];

    if (role === "tutor") tags.push("Tutor");
  else if (role === "pending_tutor") tags.push("Tutor · pending");
  else if (role === "parent") {
    tags.push("Parent");
    const { count } = await supabase.from("teen_profiles").select("user_id", { count: "exact", head: true }).eq("parent_id", uid);
    if (count) tags.push(`${count} ${count === 1 ? "child" : "children"}`);
  } else if (role === "student" || role === "teen") {
    if (role === "teen") {
      const { data: t } = await supabase.from("teen_profiles").select("first_name").eq("user_id", uid).maybeSingle();
      if (t?.first_name) name = t.first_name;
    }
    tags.push(role === "teen" ? "Teen Free" : "Free");
    const { data: enr } = await supabase
      .from("enrollments")
      .select("course_id, access_tier")
      .eq("student_id", uid)
      .eq("payment_status", "paid");
    const ids = [...new Set((enr ?? []).map((e) => e.course_id))];
    if (ids.length) {
      const { data: courses } = await supabase.from("courses").select("id, course_type").in("id", ids);
      const type = new Map((courses ?? []).map((c) => [c.id, String(c.course_type ?? "").toLowerCase()]));
      for (const e of enr ?? []) {
        const t = type.get(e.course_id) ?? "";
        const tag =
          t === "main"
            ? `Main · ${TIER[String(e.access_tier ?? "").toLowerCase()] ?? "Basic"}`
            : t === "prep"
              ? "Prep"
              : t === "business"
                ? "Business"
                : t === "teen_main"
                  ? "Teen Main"
                  : t === "teen_prep"
                    ? "Teen Prep"
                    : "";
        if (tag && !tags.includes(tag)) tags.push(tag);
      }
    }
  }
  return { name, id, tags };
}

export default function DashboardHeader() {
  const pathname = usePathname() ?? "";
  const now = useSyncExternalStore(subscribeClock, minute, () => 0);
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  const [who, setWho] = useState<Who | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
    const [locating, setLocating] = useState(false);
  // The bar is fixed (stays put while the page scrolls); this spacer keeps the page
  // from sliding under it, and follows its height when tags wrap onto two lines.
  const [height, setHeight] = useState(0);
  const measure = useCallback((el: HTMLElement | null) => {
    if (!el) return;
        // Also shared as --dash-header-h so sticky bars on pages can sit just below it.
    const root = document.documentElement;
    const ro = new ResizeObserver(() => {
      setHeight(el.offsetHeight);
      root.style.setProperty("--dash-header-h", `${el.offsetHeight}px`);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--dash-header-h");
    };
  }, []);

  useLoadOnMount(async () => {
    const [w, wx] = await Promise.all([loadWho(), fetchWeather(readJson<Place>(localStorage, PLACE_KEY) ?? LAGOS)]);
    setWho(w);
    setWeather(wx);
  });

  if (SKIP.some((r) => r.test(pathname))) return null;

  function toggleTheme() {
    const next = !isDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      /* private mode: the switch still works for this visit */
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return toast.error("Location isn't available on this device.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        let name = "Your area";
        try {
          const r = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          const j = (await r.json()) as { city?: string; locality?: string };
          name = j.city || j.locality || name;
        } catch {
          /* keep "Your area" */
        }
        const place = { lat, lon, name };
        localStorage.setItem(PLACE_KEY, JSON.stringify(place));
        sessionStorage.removeItem(WEATHER_KEY);
        setWeather(await fetchWeather(place));
        setLocating(false);
      },
      () => {
        setLocating(false);
        toast.error("Location permission was not given, so we're showing Lagos.");
      },
      { timeout: 10000, maximumAge: 60 * 60 * 1000 }
    );
  }

  const date = now ? new Date(now * 60000) : null;
  const time = date?.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const day = date?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const shortDay = date?.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const wx = weather ? weatherIcon(weather.code, weather.day) : null;

    return (
    <>
    <div aria-hidden style={{ height }} className="dash-header-spacer" />
    <header
      ref={measure}
      className="dash-header fixed top-0 left-0 right-0 lg:left-64 z-20 bg-white border-b border-slate-200 shadow-xs px-4 pt-[4.5rem] pb-3 lg:pt-3 lg:pl-10 lg:pr-36"
    >
            {/* One row on every screen: who on the left, time / weather / mode on the right. */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <p className="max-w-full truncate text-sm font-black text-[#512d7c]">{who?.name ?? " "}</p>
            {who?.id && (
              <button
                type="button"
                title="Copy your ID"
                onClick={() => who.id && navigator.clipboard?.writeText(who.id).then(() => toast.success("ID copied"))}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 hover:border-[#512d7c] cursor-pointer"
              >
                {who.id} <Copy className="h-3 w-3" />
              </button>
            )}
          </div>
          {!!who?.tags.length && (
            <div className="mt-1 flex flex-wrap gap-1">
              {who.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-[#f2b42c] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#512d7c]"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-4 text-xs">
          {date && (
            <div className="text-right leading-tight">
              <p className="font-black text-slate-800 tabular-nums">{time}</p>
                            <p className="text-[11px] text-slate-500">
                <span className="sm:hidden">{shortDay}</span>
                <span className="hidden sm:inline">{day}</span>
              </p>
            </div>
          )}
          <div className="flex items-center gap-1 sm:gap-1.5 border-l border-slate-200 pl-2 sm:pl-4">
            {wx && weather ? (
              <span className="flex items-center gap-1.5" title={`${wx.label} in ${weather.place}`}>
                <wx.Icon className="h-5 w-5 text-[#f2b42c]" />
                <span className="leading-tight">
                  <span className="block font-black text-slate-800">{weather.temp}°C</span>
                  <span className="block max-w-[56px] sm:max-w-[90px] truncate text-[11px] text-slate-500">{weather.place}</span>
                </span>
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">Weather...</span>
            )}
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              title="Use my location for the weather"
              aria-label="Use my location for the weather"
              className="rounded-md p-1 text-slate-400 hover:text-[#512d7c] disabled:opacity-50 border-0 bg-transparent cursor-pointer"
            >
              <MapPin className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`} />
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-xl border border-slate-200 bg-slate-50 p-1.5 sm:p-2 text-[#512d7c] hover:border-[#512d7c] cursor-pointer"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
        </header>
    </>
  );
}
