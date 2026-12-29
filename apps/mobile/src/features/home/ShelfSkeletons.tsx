// apps/mobile/src/features/home/ShelfSkeletons.tsx
// The outline of two shelves while the songs load.

import { StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import Skeleton from "../../components/Skeleton";
import { useShelfTileWidth } from "../../components/Tile";

function ShelfSkeletons() {
  const picture = useShelfTileWidth() - space(4);
  return [0, 1].map((shelf) => (
    <View key={shelf} style={styles.shelf}>
      <Skeleton width="50%" height={space(7)} />
      <View style={styles.tiles}>
        {[0, 1, 2].map((tile) => <Skeleton key={tile} width={picture} height={picture} />)}
      </View>
    </View>
  ));
}

const styles = StyleSheet.create({
  shelf: { marginTop: space(6), paddingHorizontal: space(4), gap: space(4), overflow: "hidden" },
  tiles: { flexDirection: "row", gap: space(4) },
});

export default ShelfSkeletons;
