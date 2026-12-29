// apps/mobile/src/features/player/PlayPauseButton.tsx
// The main control, the same in the mini player and the full one.

import { usePlayer } from "@acharyasongs/client";

import TransportButton from "./TransportButton";

function PlayPauseButton({ size }: { size: number }) {
  const { current, status, toggle } = usePlayer();
  if (!current) return null;
  const playing = status === "playing";
  return (
    <TransportButton
      filled
      shape={playing ? "pause" : "play"}
      label={`${playing ? "Pause" : "Play"} ${current.songTitle}`}
      busy={status === "loading"}
      onPress={toggle}
      size={size}
    />
  );
}

export default PlayPauseButton;
