// apps/mobile/src/theme/useTheme.ts
// The current colours, from the reader's saved theme. Dark unless they chose day, the same rule as the web.

import { useReaderPrefs, useSongColor } from "@acharyasongs/client";
import type { SongTheme } from "@acharyasongs/core";
import { colors, type Colors } from "@acharyasongs/tokens";

export interface Theme {
  colors: Colors;
  isDay: boolean;
}

export function useTheme(): Theme {
  const isDay = useReaderPrefs().prefs.theme === "day";
  return { colors: isDay ? colors.day : colors.dark, isDay };
}

/** Text and icons on a colour taken from a cover. Those colours are dark in both themes, so this is always the light ink. */
export const ON_COVER = colors.dark.ink;
export const ON_COVER_MUTED = "rgba(255,255,255,0.7)";

/** The colour a page fades down from. Null in day mode, where dark text sits on it and a dark colour would hide it. */
export function usePageColor(slug: string | null, theme?: SongTheme): string | null {
  const color = useSongColor(slug, theme);
  return useTheme().isDay ? null : color;
}

/** From a cover's colour down into the page. */
export const fadeFrom = (color: string | null, canvas: string) => (color ? { backgroundImage: `linear-gradient(to bottom, ${color}, ${canvas})` } : undefined);
