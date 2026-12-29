// apps/mobile/src/features/home/ShortcutGrid.tsx
// The quick ways back in at the top of the home page, two to a row: saved songs, playlists, singers and what was played last. Which ones appear is decided in packages/core (home.ts).

import { useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import type { Shortcut } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import CoverArt from "../../components/CoverArt";
import SingerPortrait from "../../components/SingerPortrait";
import { useTextGrow } from "../../theme/useTextGrow";
import { useTheme } from "../../theme/useTheme";
import { useSongMenu } from "../menu/SongMenu";
import PlaylistPicture, { SavedPicture } from "../playlist/PlaylistPicture";

const HEIGHT = space(14);
/** Past this text size two to a row would break names in the middle of a word, so they go one to a row, and fewer of them. */
const ONE_TO_A_ROW = 1.3;
const FEWER = 4;

function Picture({ item, size }: { item: Shortcut; size: number }) {
  switch (item.kind) {
    case "saved": return <SavedPicture size={size} />;
    case "playlist": return <PlaylistPicture songSlugs={item.songSlugs ?? []} size={size} />;
    case "person": return <View style={styles.portrait}><SingerPortrait id={item.id} name={item.title} photoUrl={item.photoUrl} size={size - space(2)} /></View>;
    case "song": return <CoverArt slug={item.id} theme={item.theme} size={size} />;
  }
}

interface Props {
  shortcuts: readonly Shortcut[];
  onPlay: (slug: string) => void;
}

function ShortcutGrid({ shortcuts, onPlay }: Props) {
  const router = useRouter();
  const openMenu = useSongMenu();
  const { colors } = useTheme();
  const grow = useTextGrow();
  const height = HEIGHT * Math.min(grow, 1.4);
  const single = grow > ONE_TO_A_ROW;
  return (
    <View style={styles.grid}>
      {(single ? shortcuts.slice(0, FEWER) : shortcuts).map((item) => (
        <Pressable
          key={item.to}
          accessibilityRole={item.plays ? "button" : "link"}
          android_ripple={{ color: colors["surface-hover"] }}
          onPress={() => (item.plays ? onPlay(item.id) : router.push(item.to as Href))}
          onLongPress={item.kind === "song" ? () => openMenu({ slug: item.id }) : undefined}
          style={[styles.card, { flexBasis: single ? "100%" : "45%", height, backgroundColor: colors["surface-raised"] }]}
        >
          <Picture item={item} size={height} />
          <AppText variant="caption" numberOfLines={2} style={styles.title}>{item.title}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space(2) },
  card: { flexGrow: 1, flexDirection: "row", alignItems: "center", gap: space(2), borderRadius: radius.sm, overflow: "hidden" },
  title: { flex: 1, fontWeight: "600", paddingRight: space(2) },
  portrait: { paddingLeft: space(2) },
});

export default ShortcutGrid;
