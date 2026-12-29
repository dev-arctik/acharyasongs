// apps/mobile/src/features/song/LetterBar.tsx
// The A to Z strip above the song list. Each letter is a full 48-point target, so it scrolls sideways rather than shrinking to fit.

import { Pressable, ScrollView, StyleSheet } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { useTheme } from "../../theme/useTheme";

interface Props {
  letters: readonly { label: string; row: number }[];
  onPick: (row: number) => void;
}

function LetterBar({ letters, onPick }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.bar, { borderBottomColor: colors.border }]}
      contentContainerStyle={styles.content}
    >
      {letters.map(({ label, row }) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={`Songs starting with ${label}`}
          android_ripple={{ color: colors["surface-hover"], borderless: true }}
          onPress={() => onPick(row)}
          style={styles.letter}
        >
          <AppText variant="h3" tone="muted">{label}</AppText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { flexGrow: 0, borderBottomWidth: StyleSheet.hairlineWidth },
  content: { paddingHorizontal: space(2) },
  letter: { minWidth: space(12), minHeight: space(12), alignItems: "center", justifyContent: "center", borderRadius: radius.md },
});

export default LetterBar;
