// apps/mobile/src/features/home/Shelf.tsx
// A titled row that scrolls sideways, with the rest behind "Show all".

import { useRouter, type Href } from "expo-router";
import { FlatList, Pressable, StyleSheet, View } from "react-native";

import type { HomeShelf } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Tile, { useShelfTileWidth } from "../../components/Tile";
import { useSongMenu } from "../menu/SongMenu";

interface Props extends HomeShelf {
  onPlay: (slug: string) => void;
}

function Shelf({ title, more, tiles, onPlay }: Props) {
  const router = useRouter();
  const openMenu = useSongMenu();
  const tileWidth = useShelfTileWidth();
  return (
    <View style={styles.shelf}>
      <View style={styles.heading}>
        <AppText variant="h1" accessibilityRole="header" style={styles.title}>{title}</AppText>
        {more && (
          <Pressable accessibilityRole="link" accessibilityLabel={`Show all: ${title}`} onPress={() => router.navigate(more as Href)} style={styles.more}>
            <AppText variant="caption" tone="muted">Show all</AppText>
          </Pressable>
        )}
      </View>
      <FlatList
        horizontal
        data={tiles}
        keyExtractor={(tile) => tile.id}
        renderItem={({ item }) => <Tile tile={item} width={tileWidth} onPlay={onPlay} onMenu={(slug) => openMenu({ slug })} />}
        initialNumToRender={3}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tiles}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: { marginTop: space(6) },
  heading: { flexDirection: "row", alignItems: "center", gap: space(3), paddingLeft: space(4) },
  title: { flex: 1 },
  more: { minHeight: space(12), justifyContent: "center", paddingHorizontal: space(4) },
  // The tiles pad themselves, so this lines the first picture up with the heading.
  tiles: { paddingHorizontal: space(2) },
});

export default Shelf;
