"use client";
// Shared look for the sign-in and sign-up pages: a split screen with a brand
// panel (slim band on phones) and a clean form card, plus the Google button,
// password box and small helpers used by both forms.
import { useState, type ReactNode, type InputHTMLAttributes } from "react";
import Image from "next/image";
import { Eye, EyeOff, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 transition focus:border-[#512d7c] focus:outline-none focus:ring-4 focus:ring-[#512d7c]/10";
export const labelCls = "mb-1.5 block text-sm font-semibold text-slate-800";
export const primaryBtn =
  "w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#512d7c] px-5 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-[#512d7c]/25 transition hover:bg-[#40225f] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";
export const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-[15px] font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer";

export const DEFAULT_POINTS = ["4 free courses to start", "Certificates anyone can check", "Real tutors and live classes"];

export function AuthShell({
  image,
  imageAlt,
  headline,
  subline,
  points = DEFAULT_POINTS,
  children,
}: {
  image: string;
  imageAlt: string;
  headline: string;
  subline: string;
  points?: string[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f8f5fc] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel: full height on laptops, a slim band on phones */}
      <aside className="relative overflow-hidden bg-[#512d7c] text-white">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover opacity-35 lg:opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#512d7c]/95 via-[#512d7c]/80 to-[#2a1342]/90" />
        <div className="relative flex h-full flex-col justify-center px-6 pt-14 pb-8 sm:px-10 sm:pt-16 lg:min-h-screen lg:px-14 lg:py-16">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#f2b42c]">DGG Academy</p>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-5xl">{headline}</h1>
          <p className="mt-2 max-w-md text-sm text-white/80 lg:mt-4 lg:text-lg">{subline}</p>
          <ul className="mt-4 flex flex-wrap gap-2 lg:mt-10 lg:flex-col lg:gap-4">
            {points.map((p) => (
              <li
                key={p}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur lg:bg-transparent lg:p-0 lg:text-base"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f2b42c] lg:h-5 lg:w-5" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Form card */}
      {/* The site header overlaps the top of the page, so leave room under it. */}
      <main className="flex justify-center px-4 py-6 sm:px-6 sm:py-10 lg:items-center lg:pt-28 lg:pb-16">
        <div className="dgg-auth-in w-full max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-[#512d7c]/10 ring-1 ring-slate-900/5 sm:p-8 -mt-4 lg:mt-0">
          {children}
        </div>
      </main>
    </div>
  );
}

export function GoogleButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[15px] font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 hover:shadow disabled:opacity-60 cursor-pointer"
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {label}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
      <span className="h-px flex-1 bg-slate-200" />
      or
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${inputCls} pr-12`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 hover:text-[#512d7c] cursor-pointer"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

/** Weak / okay / strong meter shown under a new password. */
export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
  const level = value.length < 6 ? 0 : score <= 1 ? 1 : score <= 2 ? 2 : 3;
  const text = ["Too short (at least 6 characters)", "Weak", "Okay", "Strong"][level];
  const colour = ["bg-rose-500", "bg-amber-500", "bg-sky-500", "bg-emerald-500"][level];
  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= (level || 1) ? colour : "bg-slate-200"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500">{text}</p>
    </div>
  );
}

export function FormAlert({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  const Icon = kind === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
        kind === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function Spinner() {
  return <Loader2 className="h-5 w-5 animate-spin" />;
}
