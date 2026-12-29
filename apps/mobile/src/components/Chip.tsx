// apps/mobile/src/components/Chip.tsx
// A small on/off choice. Selected is shown by fill and border together, and announced, so it never depends on colour alone.

import { Pressable, StyleSheet } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** When the label is a symbol. */
  accessibilityLabel?: string;
  disabled?: boolean;
}

function Chip({ label, selected, onPress, accessibilityLabel, disabled = false }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel ?? label}
      android_ripple={{ color: colors["surface-hover"] }}
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: colors[selected ? "accent" : "border-interactive"], backgroundColor: selected ? colors["surface-accent"] : "transparent", opacity: disabled ? 0.5 : 1 },
      ]}
    >
      <AppText variant="caption">{selected ? `✓ ${label}` : label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: space(12), minWidth: space(12), paddingHorizontal: space(4), alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: radius.pill, overflow: "hidden" },
});

export default Chip;
