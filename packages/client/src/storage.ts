// packages/client/src/storage.ts
// Where small per-device state (follows, likes, taste, reading preferences) is kept, behind one interface each app implements: localStorage on the web, on-device storage on the phone.
// Reads are synchronous so the first render already has the listener's state, with no flash of defaults.

export interface KeyValueStore {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

/** Stored JSON is untrusted: `parse` (a core sanitizer) checks it field by field. Anything unreadable counts as nothing stored, because storage throws in private windows and the app must still render. */
export function readStored<T>(store: KeyValueStore, key: string, parse: (raw: unknown) => T, fallback: () => T): T {
  try {
    const raw = store.getItem(key);
    return raw ? parse(JSON.parse(raw)) : fallback();
  } catch {
    return fallback();
  }
}

export function writeStored(store: KeyValueStore, key: string, value: unknown): void {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Blocked or full storage is fine; the state simply does not persist this session.
  }
}
