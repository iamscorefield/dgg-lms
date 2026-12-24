"use client";

import { useEffect, useRef } from "react";

/** 4-digit PIN field: big, numeric keypad on phones, masked. */
export default function PinInput({
  value,
  onChange,
  autoFocus = true,
  label = "PIN",
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  label?: string;
  id: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]{4}"
        maxLength={4}
        value={value}
        onChange={(e) => {
          e.target.setCustomValidity("");
          onChange(e.target.value.replace(/\D/g, "").slice(0, 4));
        }}
        // A plain message instead of the browser's "match the requested format".
        onInvalid={(e) => e.currentTarget.setCustomValidity("Enter your 4-digit PIN.")}
        className="w-full text-center tracking-[1em] text-2xl font-bold px-4 py-3 border border-slate-300 rounded-xl text-black transition focus:outline-none focus:border-[#512d7c] focus:ring-4 focus:ring-[#512d7c]/10"
        placeholder="••••"
      />
    </div>
  );
}
