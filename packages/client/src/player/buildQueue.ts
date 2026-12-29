// packages/client/src/player/buildQueue.ts
// Turns a list of song summaries into playable queue items. Each entry needs its recordings, which
// live in the per-song chunk, so this is the one place that fans out those fetches.
//
// It builds whatever it is given; callers hand it a batch at a time (see usePlayCollection), so a long collection starts playing at once and loads the rest behind it rather than firing every request up front.

import { pickRecording, type Performer, type QueueItem, type SongSummary, type ListenerPrefs } from "@acharyasongs/core";

import { loadSong } from "../data/corpus";

/** How many songs to resolve before the first note plays, and per batch after that. Small enough to start fast, large enough that the queue never runs dry while the next batch loads. */
export const QUEUE_BATCH = 20;

export async function buildQueueItems(
  songs: readonly SongSummary[],
  prefs: ListenerPrefs,
  performers: ReadonlyMap<string, Performer>,
  opts: { preferPerformerId?: string } = {},
): Promise<QueueItem[]> {
  const playable = songs.filter((s) => s.hasAudio);

  const settled = await Promise.allSettled(playable.map((s) => loadSong(s.slug)));

  const items: QueueItem[] = [];
  for (const result of settled) {
    // A song whose chunk failed is skipped rather than failing the whole queue — one bad
    // fetch should not stop the listener hearing the rest.
    if (result.status !== "fulfilled") continue;
    const song = result.value;
    const order = { performers, songSlug: song.slug };

    // On a singer's page the listener came for that voice, so it wins over general preference.
    const recording = opts.preferPerformerId
      ? song.recordings.find((r) => r.performerId === opts.preferPerformerId) ?? pickRecording(song.recordings, prefs, order)
      : pickRecording(song.recordings, prefs, order);

    if (!recording) continue;
    items.push({
      songSlug: song.slug,
      songTitle: song.title,
      bookName: song.book?.bookName ?? null,
      recording,
      theme: song.theme,
    });
  }
  return items;
}
