// apps/mobile/src/components/Notice.tsx
// A short message in place of content: something is missing, or did not load. Offers a retry when trying again could help.

import { Pressable, StyleSheet, View } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";

interface Props {
  message: string;
  tone?: "info" | "danger";
  onRetry?: () => void;
}

function Notice({ message, tone = "info", onRetry }: Props) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: colors[tone === "danger" ? "surface-danger" : "surface-accent"] }]}>
      <AppText>{message}</AppText>
      {onRetry && (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
          <AppText variant="h3" tone="accent">Try again</AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { margin: space(4), padding: space(4), borderRadius: radius.lg },
  retry: { minHeight: space(12), justifyContent: "center", alignSelf: "flex-start" },
});

export default Notice;
