// apps/mobile/src/features/player/LyricsCard.tsx
// The first lines of what is playing, on a card in the cover's colour under the player. Tapping it opens all of them.

import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import type { Song } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Icon from "../../components/Icon";
import { ON_COVER } from "../../theme/useTheme";
import LyricLines from "../song/LyricLines";

const PREVIEW_LINES = 6;

function LyricsCard({ song, color }: { song: Song; color: string }) {
  const router = useRouter();
  if (song.verses.length === 0) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open the lyrics of ${song.title}`} onPress={() => router.push("/lyrics")} style={[styles.card, { backgroundColor: color }]}>
      <View style={styles.heading}>
        <AppText variant="h2" style={styles.title}>Lyrics</AppText>
        <Icon name="forward" size={20} color={ON_COVER} />
      </View>
      <LyricLines verses={song.verses} lines={PREVIEW_LINES} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: space(4), padding: space(5), gap: space(4), borderRadius: radius.lg },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { color: ON_COVER },
});

export default LyricsCard;
