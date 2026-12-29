// apps/mobile/app/lyrics.tsx
// All the lyrics of what is playing, filling the screen in the cover's colour, with the position and Pause kept in reach. It follows the music to the next song.

import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { loadSong, useAsync, usePlayer, useReaderPrefs, useSongColor } from "@acharyasongs/client";
import { stripLeadingNumber, TEXT_SIZES } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../src/components/AppText";
import IconButton from "../src/components/IconButton";
import Notice from "../src/components/Notice";
import PlayPauseButton from "../src/features/player/PlayPauseButton";
import SeekBar from "../src/features/player/SeekBar";
import LyricLines from "../src/features/song/LyricLines";
import { ON_COVER, ON_COVER_MUTED, useTheme } from "../src/theme/useTheme";

function LyricsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { prefs, update } = useReaderPrefs();
  const { current } = usePlayer();
  const [attempt, setAttempt] = useState(0);
  const slug = current?.songSlug ?? null;
  const song = useAsync(() => (slug ? loadSong(slug) : Promise.reject(new Error("Nothing is playing"))), [slug, attempt]);
  const color = useSongColor(slug, current?.theme) ?? colors["surface-raised"];

  if (!current) return <Notice message="Nothing is playing." />;

  /** One button that steps through the sizes and back round, instead of a row of four. */
  const nextSize = TEXT_SIZES[(TEXT_SIZES.indexOf(prefs.textSize) + 1) % TEXT_SIZES.length]!;

  return (
    <View style={[styles.screen, { backgroundColor: color, paddingTop: insets.top + space(1), paddingBottom: insets.bottom + space(3) }]}>
      <View style={styles.bar}>
        <IconButton icon="down" label="Close the lyrics" color={ON_COVER} onPress={() => router.back()} />
        <View style={styles.names}>
          <AppText variant="h3" numberOfLines={1} accessibilityRole="header" style={styles.title}>{stripLeadingNumber(current.songTitle)}</AppText>
          <AppText variant="caption" numberOfLines={1} style={styles.singer}>{current.recording.performerName}</AppText>
        </View>
        <IconButton icon="text-size" label="Change the text size" color={ON_COVER} onPress={() => update({ textSize: nextSize })} />
      </View>

      {/* Keyed by song, so the next one starts from its first line. */}
      <ScrollView key={slug} style={styles.scroll} contentContainerStyle={styles.lyrics}>
        {song.status === "ready" && song.data.slug === slug && (
          song.data.verses.length > 0 ? <LyricLines verses={song.data.verses} /> : <AppText variant="h1" style={styles.title}>This recording has no lyrics here.</AppText>
        )}
        {song.status === "error" && <Notice tone="danger" message="Could not load the lyrics." onRetry={() => setAttempt((n) => n + 1)} />}
      </ScrollView>

      <View style={styles.controls}>
        <SeekBar onCover />
        <View style={styles.play}><PlayPauseButton diameter={space(14)} color={ON_COVER} iconColor={color} /></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: space(3) },
  names: { flex: 1, alignItems: "center" },
  title: { color: ON_COVER },
  singer: { color: ON_COVER_MUTED },
  scroll: { flex: 1 },
  lyrics: { paddingHorizontal: space(6), paddingTop: space(6), paddingBottom: space(16) },
  controls: { paddingHorizontal: space(6), paddingTop: space(2), gap: space(1) },
  play: { alignItems: "center" },
});

export default LyricsScreen;
