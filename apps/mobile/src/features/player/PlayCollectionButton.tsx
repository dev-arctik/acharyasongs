// apps/mobile/src/features/player/PlayCollectionButton.tsx
// Shuffle and the round Play button, side by side at the top of every list that can be played. While that list is playing, Play is Pause.

import { StyleSheet, View } from "react-native";

import type { PlayCollection } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import IconButton from "../../components/IconButton";
import { useTheme } from "../../theme/useTheme";
import ShuffleButton from "./ShuffleButton";

interface Props {
  play: PlayCollection;
  /** What it plays, for a screen reader. */
  name: string;
}

function PlayCollectionButton({ play, name }: Props) {
  const { colors } = useTheme();
  if (!play.canPlay) return null;
  return (
    <View style={styles.row}>
      <ShuffleButton />
      <IconButton
        icon={play.playing ? "pause" : "play"}
        label={`${play.playing ? "Pause" : "Play"} ${name}`}
        busy={play.busy}
        disabled={play.busy}
        onPress={play.press}
        size={26}
        disc={{ color: colors.accent, diameter: space(14) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: space(2) } });

export default PlayCollectionButton;
