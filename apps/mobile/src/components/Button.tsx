// apps/mobile/src/components/Button.tsx
// The one filled button, for the main action on a screen.

import { Pressable, StyleSheet } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

function Button({ label, onPress, disabled = false, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      android_ripple={{ color: colors["accent-hover"] }}
      onPress={onPress}
      style={[styles.button, { backgroundColor: colors.accent, opacity: disabled ? 0.5 : 1 }]}
    >
      <AppText variant="h2" tone="on-accent">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: space(12), paddingHorizontal: space(8), alignItems: "center", justifyContent: "center", borderRadius: radius.pill, overflow: "hidden" },
});

export default Button;
