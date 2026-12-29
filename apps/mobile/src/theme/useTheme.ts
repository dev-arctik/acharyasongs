// apps/mobile/src/theme/useTheme.ts
// The current colours, from the reader's saved theme. Dark unless they chose day, the same rule as the web.

import { useReaderPrefs } from "@acharyasongs/client";
import { colors, type Colors } from "@acharyasongs/tokens";

export interface Theme {
  colors: Colors;
  isDay: boolean;
}

export function useTheme(): Theme {
  const isDay = useReaderPrefs().prefs.theme === "day";
  return { colors: isDay ? colors.day : colors.dark, isDay };
}
