// packages/core/src/playerStop.ts
// What to do when the phone's native player stops without an error.
// Android itself can send Stop, for example while it clears away the controls of an earlier session, and it can land on a song that has only just been tapped. Nothing else reports it, so without this the song would say Loading for ever.

/** Neither ready nor on its way to being ready. A player that reached the end of its list still counts as loaded. */
export const isStopped = (player: { isLoaded: boolean; isBuffering: boolean }): boolean => !player.isLoaded && !player.isBuffering;

/** Android's own stops arrive within about a second of the player appearing. This leaves room for a slower phone. */
const SETTLED_SEC = 3;

export interface PlayAtStop {
  /** Whether the listener wants sound now, heard yet or not. */
  wantsPlay: boolean;
  /** How long the song has been heard since it started or resumed; null while it is still loading. */
  heardForSec: number | null;
  /** Whether this play has already been started again once. */
  restarted: boolean;
}

/**
 * A stop before the song has got going is not something the listener asked for, so it starts again.
 * Only once: a second stop is obeyed, and so is any stop later in the song.
 */
export function answerStop({ wantsPlay, heardForSec, restarted }: PlayAtStop): "restart" | "pause" {
  const settled = heardForSec !== null && heardForSec >= SETTLED_SEC;
  return wantsPlay && !settled && !restarted ? "restart" : "pause";
}
