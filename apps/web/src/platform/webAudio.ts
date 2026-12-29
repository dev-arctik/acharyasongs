// apps/web/src/platform/webAudio.ts
// The one audio element in the web app, behind the shared AudioEngine. It is created here, outside React, so no route or re-render can remount it and stop playback.
// Everything about queues, sleep and listening lives in packages/client; this only translates element events.

import type { AudioEngine } from "@acharyasongs/client";

const audio = document.createElement("audio");
audio.preload = "none";

/** Kept beside the element because `audio.src` reads back normalised and would not always equal the URL that was loaded. */
let loadedUrl: string | null = null;

const finiteOrNull = (n: number): number | null => (Number.isFinite(n) ? n : null);

export const webAudio: AudioEngine = {
  subscribe: (events) => {
    const off = new AbortController();
    const on = (type: keyof HTMLMediaElementEventMap, handler: () => void) => audio.addEventListener(type, handler, { signal: off.signal });

    on("playing", events.onPlaying);
    on("pause", events.onPaused);
    on("waiting", events.onWaiting);
    on("timeupdate", () => events.onTime(audio.currentTime));
    on("loadedmetadata", () => events.onDuration(finiteOrNull(audio.duration)));
    on("ended", events.onEnded);
    on("error", events.onError);
    window.addEventListener("pagehide", () => events.onLeave?.(), { signal: off.signal });

    return () => off.abort();
  },
  url: () => loadedUrl,
  load: (url) => {
    loadedUrl = url;
    audio.src = url;
    audio.load();
  },
  play: async () => {
    try {
      await audio.play();
    } catch (e: unknown) {
      // A newer load() interrupting this play() rejects it with AbortError. That is not a failure, and reporting it put a false error on the song that replaced it (B11).
      if (e instanceof DOMException && e.name === "AbortError") return;
      throw e;
    }
  },
  pause: () => audio.pause(),
  unload: () => {
    loadedUrl = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  },
  seek: (positionSec) => {
    audio.currentTime = positionSec;
  },
  positionSec: () => audio.currentTime,
  durationSec: () => finiteOrNull(audio.duration),
  paused: () => audio.paused,
  playbackRate: () => audio.playbackRate,
};
