// apps/mobile/src/components/TileGrid.tsx
// A page of tiles, as many across as the screen has room for, with the page's four states. Moods, singers, acaryas and songbooks are all this page.

import type { ReactElement } from "react";
import { FlatList, StyleSheet, useWindowDimensions, View } from "react-native";

import type { Tile as TileData } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "./AppText";
import Notice from "./Notice";
import Skeleton from "./Skeleton";
import Tile from "./Tile";

const EDGE = space(2);
const MIN_TILE_WIDTH = 164;

interface Props {
  status: "loading" | "error" | "empty" | "ready";
  tiles: TileData[];
  /** One line under the page's title saying what this is. */
  intro: string;
  /** Finishes "Could not load …". */
  what: string;
  onRetry: () => void;
}

function TileGrid({ status, tiles, intro, what, onRetry }: Props) {
  const room = useWindowDimensions().width - EDGE * 2;
  const columns = Math.max(2, Math.floor(room / MIN_TILE_WIDTH));
  const tileWidth = Math.floor(room / columns);

  let footer: ReactElement | undefined;
  if (status === "loading") {
    footer = (
      <View style={styles.skeletons}>
        {Array.from({ length: columns * 3 }, (_, i) => <View key={i} style={styles.skeleton}><Skeleton width={tileWidth - EDGE * 2} height={tileWidth} /></View>)}
      </View>
    );
  } else if (status === "error") {
    footer = <Notice tone="danger" message={`Could not load ${what}. Check your connection and try again.`} onRetry={onRetry} />;
  } else if (status === "empty") {
    footer = <Notice message="Nothing here yet." />;
  }

  return (
    <FlatList
      // A list cannot change its number of columns once drawn, so turning a tablet starts a new one.
      key={columns}
      data={tiles}
      numColumns={columns}
      keyExtractor={(tile) => tile.id}
      renderItem={({ item }) => <Tile tile={item} width={tileWidth} />}
      ListHeaderComponent={<AppText tone="muted" style={styles.intro}>{intro}</AppText>}
      ListFooterComponent={footer}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: EDGE, paddingBottom: space(6) },
  intro: { paddingHorizontal: EDGE, paddingBottom: space(4) },
  skeletons: { flexDirection: "row", flexWrap: "wrap" },
  skeleton: { padding: EDGE },
});

export default TileGrid;
