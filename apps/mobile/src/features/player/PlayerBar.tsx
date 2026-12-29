// apps/mobile/src/features/player/PlayerBar.tsx
// The mini player: a small card in the colour of the song's cover, resting on the tab bar under every page. Tapping it opens the full player.

import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { usePlayer, usePlayerProgress, useSongColor } from "@acharyasongs/client";
import { stripLeadingNumber } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import CoverArt from "../../components/CoverArt";
import { ON_COVER, ON_COVER_MUTED } from "../../theme/useTheme";
import SaveButton from "../song/SaveButton";
import PlayPauseButton from "./PlayPauseButton";

/** Used until the colours load, and for a song with none. */
const PLAIN = "#33343c";

/** Separate because it re-renders four times a second. */
function ProgressLine() {
  const { positionSec, durationSec } = usePlayerProgress();
  const share = durationSec ? Math.min(1, positionSec / durationSec) : 0;
  return (
    <View style={styles.track}>
      <View style={[styles.done, { width: `${share * 100}%` }]} />
    </View>
  );
}

function PlayerBar() {
  const router = useRouter();
  const { current, status, sleep } = usePlayer();
  const color = useSongColor(current?.songSlug ?? null, current?.theme);
  if (!current) return null;

  const singer = current.recording.performerName;
  return (
    <View style={[styles.card, { backgroundColor: color ?? PLAIN }]}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open the player for ${current.songTitle}, sung by ${singer}`}
          onPress={() => router.push("/player")}
          style={styles.identity}
        >
          <CoverArt slug={current.songSlug} theme={current.theme} size={space(10)} />
          <View style={styles.text}>
            <AppText variant="h3" numberOfLines={1} style={styles.title}>{stripLeadingNumber(current.songTitle)}</AppText>
            <AppText variant="caption" numberOfLines={1} accessibilityLiveRegion="polite" style={styles.singer}>
              {status === "error" ? `Couldn’t load · ${singer}` : sleep ? `Sleep timer on · ${singer}` : singer}
            </AppText>
          </View>
        </Pressable>
        <SaveButton slug={current.songSlug} title={current.songTitle} color={ON_COVER} />
        <PlayPauseButton color={ON_COVER} />
      </View>
      <ProgressLine />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: space(2), marginBottom: space(1), borderRadius: radius.md, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", paddingLeft: space(2), paddingRight: space(1), paddingVertical: space(1) },
  identity: { flex: 1, flexDirection: "row", alignItems: "center", gap: space(3), minHeight: space(12) },
  text: { flex: 1 },
  title: { color: ON_COVER },
  singer: { color: ON_COVER_MUTED },
  track: { height: 2, marginHorizontal: space(2), borderRadius: 1, backgroundColor: "rgba(255,255,255,0.25)" },
  done: { height: "100%", borderRadius: 1, backgroundColor: ON_COVER },
});

export default PlayerBar;
