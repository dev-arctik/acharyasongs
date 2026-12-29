// apps/web/src/features/reader/ReaderPrefsProvider.tsx
// The shared reading preferences, saved in this browser, with the theme applied to <html> once at the root.
// The theme used to be applied by each component that read the prefs, so routes that did not (books, singers) ignored a saved day theme.
// index.html sets the same attribute before first paint; this keeps it in step after a change.

import { useEffect, type ReactNode } from "react";

import { ReaderPrefsProvider as SharedReaderPrefsProvider, useReaderPrefs } from "@acharyasongs/client";

import { webStorage } from "../../platform/webStorage";

/** The app is dark-first: only "day" changes the palette, and the legacy "auto" value means the dark default. */
function ThemeAttribute() {
  const { prefs } = useReaderPrefs();
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === "day") root.setAttribute("data-theme", "day");
    else root.removeAttribute("data-theme");
  }, [prefs.theme]);
  return null;
}

function ReaderPrefsProvider({ children }: { children: ReactNode }) {
  return (
    <SharedReaderPrefsProvider store={webStorage}>
      <ThemeAttribute />
      {children}
    </SharedReaderPrefsProvider>
  );
}

export default ReaderPrefsProvider;
