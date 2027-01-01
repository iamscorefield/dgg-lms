"use client";
// Top bar on every signed-in dashboard (student, teen, parent, tutor, admin):
// who is signed in ("Learning as <name>"), the time and date, the weather where
// they are, alerts (the bell), and a light/dark switch. On phones it also holds the Menu button
// that opens the sidebar. Weather comes from Open-Meteo in the browser. The
// place is a rough guess from the network until the person taps the pin to
// share their exact location (remembered); Lagos if both fail.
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
  MapPin,
  Menu,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";
import AlertsBar from "@/components/AlertsBar";
import AlertsBell from "@/components/AlertsBell";

// Pages without the sidebar layout.
const SKIP = [/^\/dashboard\/?$/, /^\/dashboard\/membership\/checkout/, /^\/dashboard\/student\/pending/];

// The Sidebar listens for this to open or close (the Menu button lives here on phones).
export const MENU_EVENT = "dgg-menu";

// Admins: shown only as "Admin", so nothing about the admin login is ever on screen.
type Who = { label: string | null; name: string };
type Place = { lat: number; lon: number; name: string };
type Weather = { temp: number; code: number; day: boolean; at: number; place: string };

const LAGOS: Place = { lat: 6.5244, lon: 3.3792, name: "Lagos" };
const PLACE_KEY = "dgg-weather-place";
const GUESS_KEY = "dgg-weather-guess";
const WEATHER_KEY = "dgg-weather";
const THEME_KEY = "dgg-theme";

// ---- clock (ticks every second, nothing on the server) ----
const second = () => Math.floor(Date.now() / 1000);
function subscribeClock(cb: () => void) {
  const t = setInterval(cb, 1000);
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

// City name for a point, or (with no point) a rough guess of where the visitor is
// from their network. No permission needed, no key.
async function lookupPlace(lat?: number, lon?: number): Promise<Place | null> {
  try {
    const q = lat != null && lon != null ? `latitude=${lat}&longitude=${lon}&` : "";
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${q}localityLanguage=en`);
    if (!r.ok) return null;
    const j = (await r.json()) as { latitude?: number; longitude?: number; city?: string; locality?: string };
    const la = lat ?? j.latitude;
    const lo = lon ?? j.longitude;
    if (typeof la !== "number" || typeof lo !== "number") return null;
    return { lat: Math.round(la * 100) / 100, lon: Math.round(lo * 100) / 100, name: j.city || j.locality || "Your area" };
  } catch {
    return null;
  }
}

// Saved exact place, else this visit's network guess, else Lagos.
async function startingPlace(): Promise<Place> {
  const saved = readJson<Place>(localStorage, PLACE_KEY);
  if (saved) return saved;
  const guessed = readJson<Place>(sessionStorage, GUESS_KEY);
  if (guessed) return guessed;
  const guess = await lookupPlace();
  if (guess) {
    sessionStorage.setItem(GUESS_KEY, JSON.stringify(guess));
    return guess;
  }
  return LAGOS;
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

async function loadWho(): Promise<Who | null> {
  const supabase = createBrowser();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const uid = auth.user.id;
  const { data: p } = await supabase.from("profiles").select("full_name, role").eq("id", uid).maybeSingle();
  const role = String(p?.role ?? "");
  if (role === "admin") return { label: null, name: "Admin" };
  // Never fall back to the email address (it would show part of it on screen).
  let name = p?.full_name || "Welcome";
  if (role === "teen") {
    const { data: t } = await supabase.from("teen_profiles").select("first_name").eq("user_id", uid).maybeSingle();
    if (t?.first_name) name = t.first_name;
  }
  const label =
    role === "tutor" || role === "pending_tutor" ? "Teaching as" : role === "parent" ? "Signed in as" : "Learning as";
  return { label, name };
}

export default function DashboardHeader() {
  const pathname = usePathname() ?? "";
  const now = useSyncExternalStore(subscribeClock, second, () => 0);
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  const [who, setWho] = useState<Who | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [locating, setLocating] = useState(false);
  // The bar is fixed (stays put while the page scrolls); this spacer keeps the page
  // from sliding under it, and follows its height.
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
    const [w, wx] = await Promise.all([loadWho(), startingPlace().then(fetchWeather)]);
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

  async function showPlace(place: Place) {
    sessionStorage.removeItem(WEATHER_KEY);
    setWeather(await fetchWeather(place));
  }

  // Where to switch Location back on, worded for the phone or computer in use.
  function allowLocationHelp() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios)
      return /CriOS/.test(ua)
        ? "On iPhone: Settings > Chrome > Location > While Using the App, and Settings > Privacy & Security > Location Services must be on. Then tap the pin again."
        : "On iPhone: Settings > Privacy & Security > Location Services > Safari Websites > While Using the App. Then in Safari tap aA > Website Settings > Location > Allow, and tap the pin again.";
    if (/Android/.test(ua))
      return "On Android: tap the icon left of the web address > Permissions > Location > Allow. Also check phone Settings > Location is on and your browser app has Location permission. Then tap the pin again.";
    return "Click the icon left of the web address, allow Location for this site, then click the pin again.";
  }

  function locateMe() {
    if (!navigator.geolocation || !window.isSecureContext) {
      toast.error("This browser can't share your location, so we're using your network's area.");
      return;
    }
    // Ask straight away, inside the tap: phone browsers only show the
    // "Allow location?" prompt when the request comes directly from the tap.
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lon = Math.round(pos.coords.longitude * 100) / 100;
        const place = (await lookupPlace(lat, lon)) ?? { lat, lon, name: "Your area" };
        localStorage.setItem(PLACE_KEY, JSON.stringify(place));
        await showPlace(place);
        setLocating(false);
        toast.success(`Weather for ${place.name}`);
      },
      async (err) => {
        // No exact fix: fall back to the network's area instead of Lagos.
        const guess = await lookupPlace();
        if (guess) {
          sessionStorage.setItem(GUESS_KEY, JSON.stringify(guess));
          await showPlace(guess);
        }
        setLocating(false);
        const where = guess ? `your area (${guess.name})` : "Lagos";
        if (err.code === err.PERMISSION_DENIED)
          toast.error(`Location is off for this site, so we're showing ${where}. ${allowLocationHelp()}`, { duration: 12000 });
        else
          toast.error(`Couldn't get your exact location (is Location turned on on your device?). Showing ${where}.`, { duration: 7000 });
      },
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 10 * 60 * 1000 }
    );
  }

  const date = now ? new Date(now * 1000) : null;
  const time = date?.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const day = date?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const shortDay = date?.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const wx = weather ? weatherIcon(weather.code, weather.day) : null;

  return (
    <>
      <div aria-hidden style={{ height }} className="dash-header-spacer" />
      <header
        ref={measure}
        className="dash-header fixed top-0 left-0 right-0 lg:left-64 z-20 bg-white border-b border-slate-200 shadow-xs px-3 sm:px-4 py-3 lg:pl-10 lg:pr-36"
      >
        {/* One row on every screen: menu + who on the left, time / weather / mode on the right. */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(MENU_EVENT))}
              aria-label="Open menu"
              className="lg:hidden shrink-0 rounded-xl bg-[#512d7c] p-2 text-white border-0 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 leading-tight">
              {who?.label && (
                <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{who.label}</p>
              )}
              <p className="truncate text-sm sm:text-base font-black text-[#512d7c]">{who?.name ?? " "}</p>
            </div>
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
                onClick={locateMe}
                disabled={locating}
                title="Use my exact location for the weather"
                aria-label="Use my exact location for the weather"
                className="rounded-md p-1.5 sm:p-1 text-slate-400 hover:text-[#512d7c] disabled:opacity-50 border-0 bg-transparent cursor-pointer"
              >
                <MapPin className={`h-4 w-4 ${locating ? "animate-pulse" : ""}`} />
              </button>
            </div>
            <AlertsBell />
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
        <AlertsBar />
      </header>
    </>
  );
}
