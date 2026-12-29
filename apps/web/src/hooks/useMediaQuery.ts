// apps/web/src/hooks/useMediaQuery.ts
// Whether a CSS media query matches, kept live. For the rare layout that must not merely hide a subtree with CSS but avoid mounting it twice (the full player's panel).

import { useCallback, useSyncExternalStore } from "react";

/** The md breakpoint, matching Tailwind's md: prefix, so JS and CSS switch layouts at the same width. */
export const WIDE = "(min-width: 48rem)";

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
