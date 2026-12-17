"use client";

// Run a page's data loader when it mounts (or when a key changes), always
// calling the latest version of the loader. Loaders set state only after they
// await their data, and the page's initial state already shows "loading", so
// mounting doesn't trigger an extra render.

import { useEffect, useEffectEvent } from "react";

/** Calls `load` once, after the component mounts. */
export function useLoadOnMount(load: () => unknown) {
  const run = useEffectEvent(() => {
    void load();
  });
  useEffect(() => {
    run();
  }, []);
}

/** Calls `load` after mount and again whenever `key` changes. */
export function useLoadWhen(load: () => unknown, key: unknown) {
  const run = useEffectEvent(() => {
    void load();
  });
  useEffect(() => {
    run();
  }, [key]);
}
