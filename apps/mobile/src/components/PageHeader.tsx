// apps/mobile/src/components/PageHeader.tsx
// The top of a page about one thing: its picture, what kind of thing it is, its name and a line of facts, then whatever that page can do. Singers, acaryas, moods and songbooks share it.

import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import AppText from "./AppText";

export const HEADER_PICTURE_SIZE = 144;

interface Props {
  /** HEADER_PICTURE_SIZE across. */
  picture: ReactNode;
  kind: string;
  title: string;
  /** For names that come from the tradition rather than the app. */
  serif?: boolean;
  facts?: string;
  about?: ReactNode;
  actions?: ReactNode;
  /** A line under the actions. */
  note?: string;
}

function PageHeader({ picture, kind, title, serif = false, facts, about, actions, note }: Props) {
  return (
    <View style={styles.header}>
      {picture}
      <View style={styles.naming}>
        <AppText variant="caption" tone="muted">{kind}</AppText>
        <AppText variant="hero" serif={serif} accessibilityRole="header">{title}</AppText>
        {facts && <AppText tone="muted">{facts}</AppText>}
      </View>
      {about}
      {actions && <View style={styles.actions}>{actions}</View>}
      {note && <AppText variant="caption" tone="accent">{note}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: space(4), gap: space(4) },
  naming: { gap: space(1) },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space(3) },
});

export default PageHeader;
