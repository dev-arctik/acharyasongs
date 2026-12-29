// apps/mobile/src/components/Sheet.tsx
// A panel that rises from the bottom over the page, for a short list of choices. A tap outside it, or Back, closes it.

import type { ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, space } from "@acharyasongs/tokens";

import { useTheme } from "../theme/useTheme";
import AppText from "./AppText";
import Icon, { type IconName } from "./Icon";

interface Props {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

function Sheet({ open, onClose, children }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.outside} />
        <View style={[styles.panel, { backgroundColor: colors["surface-raised"], maxHeight: height * 0.8, paddingBottom: insets.bottom + space(3) }]}>
          <View style={[styles.handle, { backgroundColor: colors["border-interactive"] }]} />
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface RowProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Already chosen. */
  on?: boolean;
}

export function SheetRow({ icon, label, onPress, on = false }: RowProps) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} android_ripple={{ color: colors["surface-hover"] }} onPress={onPress} style={styles.row}>
      <Icon name={icon} color={on ? colors.accent : colors["translation-ink"]} />
      <AppText variant="h3" tone={on ? "accent" : "ink"} style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.6)" },
  outside: { flex: 1 },
  panel: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingTop: space(2) },
  handle: { alignSelf: "center", width: space(9), height: 4, borderRadius: 2, marginBottom: space(2) },
  row: { flexDirection: "row", alignItems: "center", gap: space(4), minHeight: space(13), paddingHorizontal: space(5) },
  label: { flex: 1 },
});

export default Sheet;
