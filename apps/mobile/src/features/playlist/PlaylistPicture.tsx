// apps/mobile/src/features/playlist/PlaylistPicture.tsx
// A playlist's picture: its first four covers in a square, one cover while it has fewer, and a note while it is empty. Saved songs get a heart.

import { StyleSheet, View } from "react-native";

import { useSongMap } from "@acharyasongs/client";
import { pickRows } from "@acharyasongs/core";
import { radius } from "@acharyasongs/tokens";

import CoverArt from "../../components/CoverArt";
import Icon from "../../components/Icon";
import { useTheme } from "../../theme/useTheme";

export function SavedPicture({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.frame, { width: size, height: size, backgroundColor: colors.accent }]}>
      <Icon name="heart" size={size * 0.45} color={colors["on-accent"]} />
    </View>
  );
}

function PlaylistPicture({ songSlugs, size }: { songSlugs: readonly string[]; size: number }) {
  const { colors } = useTheme();
  const { songMap } = useSongMap();
  const songs = pickRows(songSlugs, songMap).slice(0, 4);
  if (songs.length === 0) {
    return (
      <View style={[styles.frame, { width: size, height: size, backgroundColor: colors["surface-hover"] }]}>
        <Icon name="note" size={size * 0.45} color={colors.muted} />
      </View>
    );
  }
  const four = songs.length === 4;
  return (
    <View style={[styles.frame, { width: size, height: size }]}>
      {(four ? songs : songs.slice(0, 1)).map((s) => <CoverArt key={s.slug} slug={s.slug} theme={s.theme} size={four ? size / 2 : size} square={four} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", borderRadius: radius.sm, overflow: "hidden" },
});

export default PlaylistPicture;
