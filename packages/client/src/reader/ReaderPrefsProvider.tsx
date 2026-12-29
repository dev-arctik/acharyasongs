// packages/client/src/reader/ReaderPrefsProvider.tsx
// Owns the reading preferences for the whole app and saves them on the device.
// Applying the theme is the app's own job, because the web sets an attribute on <html> and the phone switches a palette; each does it once at its root by reading these prefs.

import { useCallback, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_READER_PREFS, sanitizeReaderPrefs, type ReaderPrefs } from "@acharyasongs/core";

import { readStored, writeStored, type KeyValueStore } from "../storage";
import { ReaderPrefsContext, type ReaderPrefsApi } from "./useReaderPrefs";

/** Also read by the inline script in apps/web/index.html; change both together. */
const KEY = "acharyasongs.reader";

interface Props {
  store: KeyValueStore;
  children: ReactNode;
}

export function ReaderPrefsProvider({ store, children }: Props) {
  // A stored "huge" text size used to reach TEXT_SCALE[undefined]; core checks each field against what is allowed.
  const [prefs, setPrefs] = useState<ReaderPrefs>(() => readStored(store, KEY, sanitizeReaderPrefs, () => DEFAULT_READER_PREFS));

  const update = useCallback(
    (patch: Partial<ReaderPrefs>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        writeStored(store, KEY, next);
        return next;
      });
    },
    [store],
  );

  const api = useMemo<ReaderPrefsApi>(() => ({ prefs, update }), [prefs, update]);
  return <ReaderPrefsContext.Provider value={api}>{children}</ReaderPrefsContext.Provider>;
}
