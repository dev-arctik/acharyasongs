// apps/mobile/src/features/player/PlayerBar.tsx
// The mini player, resting on the tab bar under every page. It sits outside the pages, so it stays while the listener browses, and opens the full player.
// One control only: the thumb is busy scrolling, and everything else is a tap away.

import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { usePlayer, usePlayerProgress } from "@acharyasongs/client";
import { stripLeadingNumber } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import CoverArt from "../../components/CoverArt";
import { useTheme } from "../../theme/useTheme";
import PlayPauseButton from "./PlayPauseButton";

/** Separate because it re-renders four times a second. */
function ProgressLine() {
  const { colors } = useTheme();
  const { positionSec, durationSec } = usePlayerProgress();
  const share = durationSec ? Math.min(1, positionSec / durationSec) : 0;
  return (
    <View style={[styles.track, { backgroundColor: colors["surface-hover"] }]}>
      <View style={{ width: `${share * 100}%`, height: "100%", backgroundColor: colors.accent }} />
    </View>
  );
}

function PlayerBar() {
  const router = useRouter();
  const { colors } = useTheme();
  const { current, status, sleep } = usePlayer();
  if (!current) return null;

  const singer = current.recording.performerName;
  const failed = status === "error";

  return (
    <View style={{ backgroundColor: colors["surface-raised"] }}>
      <ProgressLine />
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open the player for ${current.songTitle}, sung by ${singer}`}
          onPress={() => router.push("/player")}
          style={styles.identity}
        >
          <CoverArt slug={current.songSlug} theme={current.theme} size={space(12)} />
          <View style={styles.text}>
            <AppText variant="h3" numberOfLines={1}>{stripLeadingNumber(current.songTitle)}</AppText>
            <AppText variant="caption" tone={failed ? "danger" : "muted"} numberOfLines={1} accessibilityLiveRegion="polite">
              {failed ? `Couldn’t load · ${singer}` : sleep ? `Sleep timer on · ${singer}` : singer}
            </AppText>
          </View>
        </Pressable>
        <PlayPauseButton size={space(12)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: space(3), paddingHorizontal: space(3), paddingVertical: space(2) },
  identity: { flex: 1, flexDirection: "row", alignItems: "center", gap: space(3) },
  text: { flex: 1, gap: 2 },
});

export default PlayerBar;
