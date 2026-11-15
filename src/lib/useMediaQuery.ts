"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a media query. `serverValue` is what the server render and
 * the first client render use, so hydration never mismatches.
 */
export function useMediaQuery(query: string, serverValue: boolean) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
