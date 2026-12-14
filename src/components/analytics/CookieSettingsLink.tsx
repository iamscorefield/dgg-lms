"use client";

import { OPEN_SETTINGS_EVENT } from "@/lib/analytics";

// Footer link that reopens the cookie banner so visitors can change their choice.
export default function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
