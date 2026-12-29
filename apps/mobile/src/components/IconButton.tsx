// apps/mobile/src/components/IconButton.tsx
// A control shown as an icon. The touch area is always at least 48 across, however small the picture. `label` is what a screen reader says.

import { Pressable, StyleSheet, View, type ColorValue } from "react-native";

import { space } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";
import Icon, { type IconName } from "./Icon";

const TOUCH = space(12);

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** The picture's size. */
  size?: number;
  /** Something that stays on, like shuffle. Marked by a dot as well as the colour, so it never depends on colour alone. */
  on?: boolean;
  /** The round, filled one: the main action. */
  disc?: { color: ColorValue; diameter: number };
  color?: ColorValue;
  disabled?: boolean;
  busy?: boolean;
}

function IconButton({ icon, label, onPress, size = 24, on, disc, color, disabled = false, busy = false }: Props) {
  const { colors } = useTheme();
  const diameter = Math.max(TOUCH, disc?.diameter ?? 0);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy, selected: on }}
      disabled={disabled}
      android_ripple={{ color: colors["surface-hover"], borderless: !disc, radius: diameter / 2 }}
      onPress={onPress}
      style={[
        styles.button,
        { width: diameter, height: diameter, borderRadius: diameter / 2, opacity: disabled ? 0.35 : busy ? 0.6 : 1 },
        disc && { backgroundColor: disc.color, overflow: "hidden" },
      ]}
    >
      <Icon name={icon} size={size} color={on ? colors.accent : (color ?? (disc ? colors.canvas : colors.ink))} />
      {on && <View style={[styles.dot, { backgroundColor: colors.accent }]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", bottom: 5, width: 4, height: 4, borderRadius: 2 },
});

export default IconButton;
