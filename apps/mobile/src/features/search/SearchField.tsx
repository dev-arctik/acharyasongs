// apps/mobile/src/features/search/SearchField.tsx
// The search box. It stays put above the results, so the words can be changed without scrolling back up.

import { useRef, type ComponentRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { radius, space, type as typeScale } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { useTheme } from "../../theme/useTheme";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

function SearchField({ value, onChange }: Props) {
  const { colors, isDay } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View style={[styles.box, { backgroundColor: colors["surface-raised"], borderColor: colors["border-interactive"] }]}>
      <TextInput
        ref={input}
        accessibilityLabel="Search songs, singers, acaryas and books"
        placeholder="Songs, singers, acaryas, books"
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChange}
        // The keyboard would "correct" every Sanskrit and Bengali word into an English one.
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        returnKeyType="search"
        keyboardAppearance={isDay ? "light" : "dark"}
        selectionColor={colors.accent}
        style={[styles.input, { color: colors.ink, fontSize: typeScale.body.size }]}
      />
      {value !== "" && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear the search"
          onPress={() => {
            onChange("");
            input.current?.focus();
          }}
          style={styles.clear}
        >
          <AppText variant="h3" tone="accent">Clear</AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", marginHorizontal: space(4), marginBottom: space(2), borderWidth: 1, borderRadius: radius.lg },
  input: { flex: 1, minHeight: space(12), paddingHorizontal: space(4) },
  clear: { minHeight: space(12), justifyContent: "center", paddingHorizontal: space(4) },
});

export default SearchField;
