// apps/mobile/src/components/RowSkeletons.tsx
// Placeholder rows for a list that is on its way.

import { StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import { ROW_HEIGHT } from "./ListRow";
import Skeleton from "./Skeleton";

function RowSkeletons({ count }: { count: number }) {
  return (
    <View style={styles.rows}>
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} width="100%" height={ROW_HEIGHT - space(3)} />)}
    </View>
  );
}

const styles = StyleSheet.create({ rows: { padding: space(4), gap: space(3) } });

export default RowSkeletons;
