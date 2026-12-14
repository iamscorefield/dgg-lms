"use client";

import { useEffect } from "react";
import { track, type EventParams } from "@/lib/analytics";

// Fires one GA event when a (server-rendered) page is shown. The timer is
// cleared on unmount, so React's dev double-mount still sends it only once.
export default function TrackOnView({ event, params }: { event: string; params?: EventParams }) {
  useEffect(() => {
    // After the page_view for this route (sent 150ms after navigation).
    const t = window.setTimeout(() => track(event, params), 300);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
