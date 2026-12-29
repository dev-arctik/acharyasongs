// apps/web/src/platform/webStorage.ts
// The browser's side of the shared KeyValueStore. Access can throw (private windows, blocked site data); packages/client guards every call, so this stays a plain pass-through.

import type { KeyValueStore } from "@acharyasongs/client";

export const webStorage: KeyValueStore = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};
