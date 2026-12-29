// apps/mobile/src/features/player/TransportButton.tsx
// Play, pause, next and previous: the four controls everyone knows by shape. They are drawn with plain views, so the app needs no icon library; every other control carries a text label.

import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "../../theme/useTheme";

type Shape = "play" | "pause" | "next" | "previous";

interface Props {
  shape: Shape;
  label: string;
  onPress: () => void;
  size: number;
  /** The main control: dark on a light disc. */
  filled?: boolean;
  disabled?: boolean;
  busy?: boolean;
}

interface DrawProps {
  color: string;
  height: number;
}

/** A border on one side of a box with no size of its own draws a triangle. */
function Triangle({ color, height, flip = false }: DrawProps & { flip?: boolean }) {
  return (
    <View
      style={[
        styles.triangle,
        { borderTopWidth: height / 2, borderBottomWidth: height / 2, borderLeftWidth: height * 0.8, borderLeftColor: color },
        flip && styles.flipped,
      ]}
    />
  );
}

const Bar = ({ color, height }: DrawProps) => <View style={{ width: height * 0.26, height, backgroundColor: color, borderRadius: height * 0.06 }} />;

function Drawing({ shape, color, height }: DrawProps & { shape: Shape }) {
  switch (shape) {
    // Nudged right: a triangle looks off-centre when its box is centred.
    case "play": return <View style={{ marginLeft: height * 0.2 }}><Triangle color={color} height={height} /></View>;
    case "pause": return <View style={[styles.row, { gap: height * 0.26 }]}><Bar color={color} height={height} /><Bar color={color} height={height} /></View>;
    case "next": return <View style={styles.row}><Triangle color={color} height={height} /><Bar color={color} height={height} /></View>;
    case "previous": return <View style={styles.row}><Bar color={color} height={height} /><Triangle flip color={color} height={height} /></View>;
  }
}

function TransportButton({ shape, label, onPress, size, filled = false, disabled = false, busy = false }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      disabled={disabled}
      android_ripple={{ color: colors["surface-hover"], borderless: !filled }}
      onPress={onPress}
      style={[
        styles.button,
        { width: size, height: size, borderRadius: size / 2, opacity: disabled ? 0.35 : busy ? 0.6 : 1 },
        filled && { backgroundColor: colors.ink, overflow: "hidden" },
      ]}
    >
      <Drawing shape={shape} color={filled ? colors.canvas : colors.ink} height={size * 0.36} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  triangle: { width: 0, height: 0, borderTopColor: "transparent", borderBottomColor: "transparent" },
  flipped: { transform: [{ scaleX: -1 }] },
});

export default TransportButton;
