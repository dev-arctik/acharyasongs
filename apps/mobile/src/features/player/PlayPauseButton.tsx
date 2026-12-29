// apps/mobile/src/features/player/PlayPauseButton.tsx
// Play and pause for whatever is on, the same in the mini player, the full one and the lyrics.

import type { ColorValue } from "react-native";

import { usePlayer } from "@acharyasongs/client";

import IconButton from "../../components/IconButton";
import { useTheme } from "../../theme/useTheme";

interface Props {
  /** Left out for a bare icon. */
  diameter?: number;
  color?: ColorValue;
  /** The icon's colour on the disc. */
  iconColor?: ColorValue;
}

function PlayPauseButton({ diameter, color, iconColor }: Props) {
  const { colors } = useTheme();
  const { current, status, toggle } = usePlayer();
  if (!current) return null;
  const playing = status === "playing" || status === "loading";
  return (
    <IconButton
      icon={playing ? "pause" : "play"}
      label={`${playing ? "Pause" : "Play"} ${current.songTitle}`}
      busy={status === "loading"}
      onPress={toggle}
      size={diameter ? diameter * 0.46 : 28}
      disc={diameter ? { color: color ?? colors.ink, diameter } : undefined}
      color={diameter ? iconColor : color}
    />
  );
}

export default PlayPauseButton;
