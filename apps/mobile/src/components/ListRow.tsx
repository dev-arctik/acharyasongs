// apps/mobile/src/components/ListRow.tsx
// One tappable line in any list: a picture, a name and a line about it. Songs, singers and acaryas all use it, so a mixed list lines up.

import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import { useTextGrow } from "../theme/useTextGrow";
import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";

/** At the default text size. Fixed, so a long list can jump to a row without measuring everything above it. */
export const ROW_HEIGHT = 68;

export const PICTURE_SIZE = space(12);

interface Props {
  /** PICTURE_SIZE across. */
  picture: ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
  onLongPress?: () => void;
  /** What a tap does: go somewhere, or act in place. */
  action?: "link" | "button";
  /** The one playing now. */
  active?: boolean;
  /** A control of its own at the end of the row. */
  trailing?: ReactNode;
}

function ListRow({ picture, title, subtitle, onPress, onLongPress, action = "link", active = false, trailing }: Props) {
  const { colors } = useTheme();
  const height = ROW_HEIGHT * useTextGrow();
  return (
    <Pressable accessibilityRole={action} accessibilityState={{ selected: active }} android_ripple={{ color: colors["surface-hover"] }} onPress={onPress} onLongPress={onLongPress} style={[styles.row, { height }, trailing !== undefined && styles.tight]}>
      {picture}
      <View style={styles.text}>
        <AppText variant="h3" tone={active ? "accent" : "ink"} numberOfLines={1}>{title}</AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>{subtitle}</AppText>
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space(3), paddingHorizontal: space(4) },
  // A control brings its own space.
  tight: { paddingRight: space(1) },
  text: { flex: 1, gap: 2 },
});

export default ListRow;
