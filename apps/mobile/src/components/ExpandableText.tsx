// apps/mobile/src/components/ExpandableText.tsx
// A paragraph that shows a few lines and opens on request, so a long biography does not push the songs off the screen.

import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { space } from "@acharyasongs/tokens";

import AppText from "./AppText";

const LINES = 3;

function ExpandableText({ children }: { children: string }) {
  const [expanded, setExpanded] = useState(false);
  // Measured from an unclipped copy, because how many lines a text takes depends on the phone and its text size.
  const [lineCount, setLineCount] = useState(0);
  return (
    <View>
      <AppText tone="translation-ink" numberOfLines={expanded ? undefined : LINES}>{children}</AppText>
      <View style={styles.measure} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <AppText onTextLayout={(e) => setLineCount(e.nativeEvent.lines.length)}>{children}</AppText>
      </View>
      {lineCount > LINES && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded((v) => !v)} style={styles.toggle}>
          <AppText variant="h3" tone="accent">{expanded ? "Show less" : "Show more"}</AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  measure: { position: "absolute", left: 0, right: 0, opacity: 0 },
  toggle: { minHeight: space(12), justifyContent: "center", alignSelf: "flex-start" },
});

export default ExpandableText;
