"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * true in the browser after hydration, false during server render.
 * The React-recommended replacement for `useEffect(() => setMounted(true), [])`,
 * which triggers an extra render on every mount.
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
