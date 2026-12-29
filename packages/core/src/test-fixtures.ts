// packages/core/src/test-fixtures.ts
// Builders for the domain objects the tests need, with every required field defaulted.
// Tests pass only the fields their assertion actually turns on, so adding a field to
// SongSummary or Performer does not break every fixture in the suite.
// Not exported from index.ts — this is test scaffolding, not part of the package surface.

import type { SongTheme } from "./themes.js";
import type { Performer, SongSummary } from "./types.js";

export function songSummary(over: Partial<SongSummary> & Pick<SongSummary, "slug">): SongSummary {
  return {
    id: over.slug,
    title: over.slug,
    composerName: null,
    bookName: null,
    kind: "song",
    reference: null,
    recordedAs: null,
    incipit: "",
    hasAudio: false,
    recordingCount: 0,
    theme: "default" satisfies SongTheme,
    ...over,
  };
}

export function performer(over: Partial<Performer> & Pick<Performer, "id">): Performer {
  return {
    name: over.id,
    recordingCount: 0,
    isGroup: false,
    songCount: 0,
    topComposers: [],
    topBooks: [],
    ...over,
  };
}
