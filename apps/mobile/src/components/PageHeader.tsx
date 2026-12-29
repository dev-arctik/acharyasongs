// apps/mobile/src/components/PageHeader.tsx
// The top of a page about one thing: its picture on a colour that fades into the page, its name and a line of facts, then what the page can do, with Play always at the right. Songs, singers, acaryas, playlists and songbooks share it.

import { Stack } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import { fadeFrom, useTheme } from "../theme/useTheme";
import AppText from "./AppText";

export const HEADER_PICTURE_SIZE = 208;

interface Props {
  /** HEADER_PICTURE_SIZE across. */
  picture: ReactNode;
  title: string;
  /** For names that come from the tradition rather than the app. */
  serif?: boolean;
  facts?: ReactNode;
  about?: ReactNode;
  /** From the picture (usePageColor). The title bar takes it too, so the two read as one. */
  color?: string | null;
  /** Small controls at the left. */
  actions?: ReactNode;
  /** Shuffle and Play, at the right. */
  play?: ReactNode;
}

function PageHeader({ picture, title, serif = false, facts, about, color = null, actions, play }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.header, fadeFrom(color, colors.canvas)]}>
      <Stack.Screen options={{ headerStyle: { backgroundColor: color ?? colors.canvas } }} />
      <View style={styles.picture}>{picture}</View>
      <View style={styles.naming}>
        <AppText variant="display" serif={serif} accessibilityRole="header">{title}</AppText>
        {typeof facts === "string" ? <AppText variant="caption" tone="translation-ink">{facts}</AppText> : facts}
      </View>
      {about}
      {(actions || play) && (
        <View style={styles.controls}>
          <View style={styles.actions}>{actions}</View>
          {play}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space(4), paddingBottom: space(2), gap: space(3) },
  picture: { alignItems: "center", paddingBottom: space(3) },
  naming: { gap: space(1) },
  controls: { flexDirection: "row", alignItems: "center", gap: space(2), minHeight: space(14) },
  actions: { flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space(1) },
});

export default PageHeader;
