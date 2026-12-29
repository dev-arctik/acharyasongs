// packages/client/src/data/covers.ts
// Which songs have a painted cover, its URL, and the page colour picked from it. Both lists are written by the extract, fetched once per session and shared by every cover on screen.
// Asking the list first avoids a 404 per tile, and a song without a cover keeps its theme artwork and that artwork's colour.

import { useSyncExternalStore } from "react";

import { fallbackArt, type SongTheme } from "@acharyasongs/core";

import { corpusUrl, loadCoverColors, loadCoverMap, type CoverColors } from "./corpus";

interface Pictures {
  /** Whether the list has been asked for and answered, even with a failure. */
  known: boolean;
  /** Song slug -> the slug its picture is filed under. */
  coverOf: Readonly<Record<string, string>>;
  colors: CoverColors;
}

let pictures: Pictures = { known: false, coverOf: {}, colors: { covers: {}, themes: {} } };
let requested = false;
const listeners = new Set<() => void>();

function publish(next: Pictures): void {
  pictures = next;
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!requested) {
    requested = true;
    // Colours only decorate, so a failure there must not cost anyone the covers.
    Promise.all([loadCoverMap(), loadCoverColors().catch(() => pictures.colors)])
      .then(([coverOf, colors]) => {
        publish({ known: true, coverOf, colors });
      })
      // No list means no covers: every song keeps its theme artwork, which is what it showed before covers existed.
      .catch(() => {
        requested = false;
        publish({ ...pictures, known: true });
      });
  }
  return () => listeners.delete(listener);
}

const snapshot = () => pictures;
const usePictures = () => useSyncExternalStore(subscribe, snapshot, snapshot);

/** The painted cover for a song, null for one that has none, and undefined until that is known, so a stand-in picture is not shown for a song that has its own. */
export function useSongCover(slug: string | null): string | null | undefined {
  const { known, coverOf } = usePictures();
  if (slug && !known) return undefined;
  const cover = slug && coverOf[slug];
  return cover ? corpusUrl(`covers/${cover}.jpg`) : null;
}

/** A dark colour from the song's picture, on which white text always reads. Null until the colours load. */
export function useSongColor(slug: string | null, theme?: SongTheme): string | null {
  const { coverOf, colors } = usePictures();
  return slug ? (colors.covers[coverOf[slug] ?? slug] ?? colors.themes[theme ?? fallbackArt(slug).theme] ?? null) : null;
}

/** The best picture there is of a song, for the lock screen, which shows one image and cannot layer them. */
export function songPictureUrl(slug: string, theme?: SongTheme): string {
  return corpusUrl(pictures.coverOf[slug] ? `covers/${pictures.coverOf[slug]}.jpg` : `art/${theme ?? "default"}.jpg`);
}
