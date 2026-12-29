// packages/core/src/playerStop.ts
// What to do when the phone's native player stops without an error.
// Android itself can send Stop, for example while it clears away the controls of an earlier session, and it can land on a song that has only just been tapped. Nothing else reports it, so without this the song would say Loading for ever.

/** Neither ready nor on its way to being ready. A player that reached the end of its list still counts as loaded. */
export const isStopped = (player: { isLoaded: boolean; isBuffering: boolean }): boolean => !player.isLoaded && !player.isBuffering;

/**
 * A stop while the listener is still waiting for sound is not something they asked for, so the song starts again.
 * Only once: a second stop in a row is obeyed, and so is any stop while the song can be heard.
 */
export function answerStop(waitingForSound: boolean, alreadyRestarted: boolean): "restart" | "pause" {
  return waitingForSound && !alreadyRestarted ? "restart" : "pause";
}
