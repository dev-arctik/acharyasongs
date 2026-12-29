// apps/web/src/platform/webNowPlaying.ts
// The lock screen, headset buttons and media keys, through the browser's Media Session. Browsers without it simply show no controls.

import { SKIP_SECONDS, type NowPlayingControls } from "@acharyasongs/client";

const HANDLED = ["play", "pause", "stop", "nexttrack", "previoustrack", "seekto", "seekforward", "seekbackward"] as const;

const supported = "mediaSession" in navigator;

export const webNowPlaying: NowPlayingControls = {
  show: (track, actions) => {
    if (!supported) return () => {};
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork: [{ src: new URL(track.artworkUrl, window.location.origin).href, sizes: "800x800", type: "image/jpeg" }],
    });
    session.setActionHandler("play", actions.play);
    session.setActionHandler("pause", actions.pause);
    session.setActionHandler("stop", actions.stop);
    session.setActionHandler("nexttrack", actions.next);
    session.setActionHandler("previoustrack", actions.previous);
    session.setActionHandler("seekto", (d) => {
      if (d.seekTime !== undefined) actions.seek(d.seekTime);
    });
    session.setActionHandler("seekforward", (d) => actions.skipBy(d.seekOffset ?? SKIP_SECONDS));
    session.setActionHandler("seekbackward", (d) => actions.skipBy(-(d.seekOffset ?? SKIP_SECONDS)));
    return () => {
      for (const action of HANDLED) session.setActionHandler(action, null);
    };
  },
  setState: (state) => {
    if (supported) navigator.mediaSession.playbackState = state;
  },
};
