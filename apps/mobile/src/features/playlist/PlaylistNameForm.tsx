// apps/mobile/src/features/playlist/PlaylistNameForm.tsx
// Naming a playlist, when it is made and when it is renamed. Sits inside a Sheet. An empty name is allowed for a new one, which then gets a numbered name.

import { useEffect, useRef, useState, type ComponentRef } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { PLAYLIST_NAME_MAX } from "@acharyasongs/core";
import { radius, space, type as typeScale } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Button from "../../components/Button";
import Chip from "../../components/Chip";
import { useTheme } from "../../theme/useTheme";

const WINDOW_READY_MS = 250;

interface Props {
  title: string;
  initial?: string;
  action: string;
  onDone: (name: string) => void;
  onCancel: () => void;
}

function PlaylistNameForm({ title, initial = "", action, onDone, onCancel }: Props) {
  const { colors, isDay } = useTheme();
  const [name, setName] = useState(initial);
  const field = useRef<ComponentRef<typeof TextInput>>(null);

  // autoFocus runs before the sheet's window can take the keyboard, so Android focuses the field and shows no keyboard.
  useEffect(() => {
    const timer = setTimeout(() => field.current?.focus(), WINDOW_READY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.form}>
      <AppText variant="h1" accessibilityRole="header">{title}</AppText>
      <TextInput
        ref={field}
        accessibilityLabel="Playlist name"
        placeholder="My playlist"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
        maxLength={PLAYLIST_NAME_MAX}
        returnKeyType="done"
        onSubmitEditing={() => onDone(name)}
        keyboardAppearance={isDay ? "light" : "dark"}
        selectionColor={colors.accent}
        style={[styles.input, { color: colors.ink, backgroundColor: colors["surface-hover"], fontSize: typeScale.h2.size }]}
      />
      <View style={styles.actions}>
        <Chip label="Cancel" selected={false} onPress={onCancel} />
        <Button label={action} onPress={() => onDone(name)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: space(5), gap: space(4) },
  input: { minHeight: space(13), paddingHorizontal: space(4), borderRadius: radius.md },
  actions: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: space(3) },
});

export default PlaylistNameForm;
