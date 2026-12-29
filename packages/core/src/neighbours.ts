// packages/core/src/neighbours.ts
// The phone's native player changes track by itself when Next or Previous is pressed on the lock screen, but what comes next is this package's decision (queue.ts).
// So the song is loaded between two silent clips, and arriving at one of them is read here as what the listener, or the end of the song, asked for.

/** Where the song sits in the native playlist: silence, song, silence. */
export const SONG_POSITION = 1;

/** The last reported position can be this far behind the real end, since positions arrive a few times a second. */
const END_TOLERANCE_SEC = 1.5;

export type Landing = "previous" | "next" | "ended";

/** `positionSec` is the last position heard within the song. A song of unknown length cannot be told from a Next press, and moving on is right for both. */
export function readLanding(index: number, positionSec: number, durationSec: number | null): Landing {
  if (index < SONG_POSITION) return "previous";
  return durationSec !== null && positionSec >= durationSec - END_TOLERANCE_SEC ? "ended" : "next";
}
