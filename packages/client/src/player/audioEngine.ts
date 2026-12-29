// packages/client/src/player/audioEngine.ts
// What the player needs from a platform, and nothing more: something that plays one URL at a time, and the operating system's now-playing controls.
// The web implements these over an <audio> element and Media Session, the phone over its native audio module. Queue, sleep timer and listen tracking stay in PlayerProvider, so they behave the same in both.

export interface AudioEngineEvents {
  /** Sound is actually coming out, after a start, a resume or a stall. */
  onPlaying: () => void;
  onPaused: () => void;
  /** Playback stalled waiting for data. */
  onWaiting: () => void;
  onTime: (positionSec: number) => void;
  /** Null when the length is unknown. The corpus carries no durations, so this is the only source. */
  onDuration: (durationSec: number | null) => void;
  onEnded: () => void;
  onError: () => void;
  /** The app or page is going away. Optional for engines that cannot tell. */
  onLeave?: () => void;
}

export interface AudioEngine {
  /** Returns the unsubscribe. */
  subscribe: (events: AudioEngineEvents) => () => void;
  /** The URL last loaded, exactly as given; null when nothing is loaded. */
  url: () => string | null;
  load: (url: string) => void;
  /** Rejects only when playback genuinely fails. Being interrupted by a newer load resolves, because that is not a failure. */
  play: () => Promise<void>;
  pause: () => void;
  unload: () => void;
  seek: (positionSec: number) => void;
  positionSec: () => number;
  durationSec: () => number | null;
  paused: () => boolean;
  playbackRate: () => number;
}

export interface NowPlayingTrack {
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
}

/** What the lock screen, headset and media keys can ask for. */
export interface NowPlayingActions {
  play: () => void;
  pause: () => void;
  stop: () => void;
  /** Null when there is nothing to go to, so the control can be hidden. */
  next: (() => void) | null;
  previous: () => void;
  seek: (positionSec: number) => void;
  /** Negative goes back. */
  skipBy: (seconds: number) => void;
}

export interface NowPlayingControls {
  /** Shows a track with its controls. Returns a cleanup, run before the next track is shown. */
  show: (track: NowPlayingTrack, actions: NowPlayingActions) => () => void;
  setState: (state: "none" | "playing" | "paused") => void;
}
