// packages/core/src/playerStop.test.ts
// Checks when a silent stop of the phone's player starts the song again and when it is obeyed.

import { describe, expect, it } from "vitest";

import { answerStop, isStopped } from "./playerStop.js";

describe("isStopped", () => {
  it("is true only when the player is neither ready nor loading", () => {
    expect(isStopped({ isLoaded: false, isBuffering: false })).toBe(true);
    expect(isStopped({ isLoaded: false, isBuffering: true })).toBe(false);
    expect(isStopped({ isLoaded: true, isBuffering: false })).toBe(false);
  });
});

describe("answerStop", () => {
  const play = { wantsPlay: true, heardForSec: null, restarted: false };

  it("starts a song again when it was stopped before it could be heard", () => {
    expect(answerStop(play)).toBe("restart");
  });

  it("starts it again when the stop lands just after the first sound", () => {
    expect(answerStop({ ...play, heardForSec: 0.03 })).toBe("restart");
  });

  it("obeys a stop once the song has got going", () => {
    expect(answerStop({ ...play, heardForSec: 3 })).toBe("pause");
  });

  it("obeys a second stop, so it can never loop", () => {
    expect(answerStop({ ...play, restarted: true })).toBe("pause");
    expect(answerStop({ wantsPlay: true, heardForSec: 0.03, restarted: true })).toBe("pause");
  });

  it("does not start a song the listener has paused", () => {
    expect(answerStop({ ...play, wantsPlay: false })).toBe("pause");
  });
});
