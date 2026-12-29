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
  it("starts a song again when it was stopped before it could be heard", () => {
    expect(answerStop(true, false)).toBe("restart");
  });

  it("obeys a second stop in a row, so it can never loop", () => {
    expect(answerStop(true, true)).toBe("pause");
  });

  it("obeys a stop while the song is playing or paused", () => {
    expect(answerStop(false, false)).toBe("pause");
  });
});
