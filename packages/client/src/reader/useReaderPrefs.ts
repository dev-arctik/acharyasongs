// packages/client/src/reader/useReaderPrefs.ts
// Reading preferences (text size, translation, word meanings, theme). Text size is an accessibility feature, not a preference toy, so it survives reloads.
// One shared store, ReaderPrefsProvider at the app root, owns and persists them; this hook only reads it, so every surface sees the same prefs.

import { createContext, useContext } from "react";

import type { ReaderPrefs, TextSize } from "@acharyasongs/core";

export type { ReaderPrefs, TextSize };

export const TEXT_SCALE: Record<TextSize, string> = {
  s: "0.9",
  m: "1",
  l: "1.15",
  xl: "1.3",
};

export interface ReaderPrefsApi {
  prefs: ReaderPrefs;
  update: (patch: Partial<ReaderPrefs>) => void;
}

export const ReaderPrefsContext = createContext<ReaderPrefsApi | null>(null);

export function useReaderPrefs(): ReaderPrefsApi {
  const api = useContext(ReaderPrefsContext);
  if (!api) throw new Error("useReaderPrefs must be used inside <ReaderPrefsProvider>");
  return api;
}
