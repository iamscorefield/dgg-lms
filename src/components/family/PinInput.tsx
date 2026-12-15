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
      <label htmlFor={id} className="block text-sm font-semibold text-[#512d7c] mb-1">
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
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
        className="w-full text-center tracking-[1em] text-2xl font-bold px-4 py-3 border border-gray-300 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
        placeholder="••••"
      />
    </div>
  );
}
