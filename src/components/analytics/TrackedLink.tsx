"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { track, type EventParams } from "@/lib/analytics";

// next/link that also sends a GA event on click (for server components).
export default function TrackedLink({
  event,
  params,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { event: string; params?: EventParams }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, params);
        onClick?.(e);
      }}
    />
  );
}
