// apps/mobile/src/components/PageLoading.tsx
// The outline of a page about one thing (see PageHeader) while it loads.

import { StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import { HEADER_PICTURE_SIZE } from "./PageHeader";
import RowSkeletons from "./RowSkeletons";
import Skeleton from "./Skeleton";

function PageLoading() {
  return (
    <View>
      <View style={styles.header}>
        <View style={styles.picture}><Skeleton width={HEADER_PICTURE_SIZE} height={HEADER_PICTURE_SIZE} /></View>
        <Skeleton width="70%" height={40} />
        <Skeleton width="45%" height={16} />
      </View>
      <RowSkeletons count={4} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space(4), paddingBottom: space(2), gap: space(3) },
  picture: { alignItems: "center", paddingBottom: space(3) },
});

export default PageLoading;
