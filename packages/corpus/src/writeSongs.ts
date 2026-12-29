// packages/corpus/src/writeSongs.ts
// Writes everything that carries song text: a file per song, the light list the apps load first, and both search indexes. Called once for the full corpus and once for its lyrics-only copy, so the two cannot drift apart.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { buildFullTextIndex, buildMetadataIndex, type Song, type SongSummary, type SongText } from "@acharyasongs/core";

function summary(s: Song): SongSummary {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    composerName: s.composerName,
    bookName: s.book?.bookName ?? null,
    kind: s.kind,
    reference: s.reference,
    recordedAs: s.recordedAs,
    incipit: (s.verses[0]?.text ?? "").split("\n")[0]?.trim() ?? "",
    hasAudio: s.hasAudio,
    recordingCount: s.recordings.length,
    theme: s.theme,
  };
}

const searchable = (s: Song): SongText => ({
  id: s.id,
  slug: s.slug,
  title: s.title,
  verses: s.verses.map((v) => v.text).join("\n"),
  translation: s.translation.map((t) => t.text).join("\n"),
});

/** `aliases` are other names to find a song by, by slug. */
export async function writeSongs(out: string, songs: readonly Song[], aliases: ReadonlyMap<string, string>): Promise<void> {
  const write = (name: string, value: unknown) => writeFile(join(out, name), JSON.stringify(value), "utf8");
  const index = songs.map(summary);
  await mkdir(join(out, "songs"), { recursive: true });
  // Search indexes are built here, once, and shipped as JSON. Rebuilding them in the browser would repeat this work on every visit.
  // The metadata tier is small enough to load eagerly; the full-text tier is fetched only when a reader asks to search inside lyrics.
  await Promise.all([
    write("index.json", index),
    write("search.json", buildMetadataIndex(index.map((s) => ({ ...s, aliases: aliases.get(s.slug) })))),
    write("search-fulltext.json", buildFullTextIndex(songs.map(searchable))),
    ...songs.map((s) => write(join("songs", `${s.slug}.json`), s)),
  ]);
}
