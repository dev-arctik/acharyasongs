// apps/mobile/src/platform/phoneStorage.ts
// The phone's side of the shared KeyValueStore: one small file per key in the app's private folder, which survives updates and is removed with the app.
// Reads are synchronous so the first screen already has the listener's follows and theme. packages/client guards every call, so errors are left to throw.

import { File, Paths } from "expo-file-system";

import type { KeyValueStore } from "@acharyasongs/client";

const fileFor = (key: string): File => new File(Paths.document, `${key}.json`);

export const phoneStorage: KeyValueStore = {
  getItem: (key) => {
    const file = fileFor(key);
    return file.exists ? file.textSync() : null;
  },
  setItem: (key, value) => {
    const file = fileFor(key);
    if (!file.exists) file.create();
    file.write(value);
  },
};
