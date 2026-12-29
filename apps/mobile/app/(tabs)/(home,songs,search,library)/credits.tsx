// apps/mobile/app/(tabs)/(home,songs,search,library)/credits.tsx
// About the app: its version and updates, then where everything in it came from. The words are shared with the web (core credits.ts), because the photographs' licences require them.

import { useRouter, type Href } from "expo-router";
import { useMemo, type ReactNode } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";

import { loadComposers, loadPerformers, useAsync } from "@acharyasongs/client";
import { CREDITS_INTRO, CREDIT_SECTIONS, PORTRAITS_INTRO, portraitCreditLine, portraitCredits, type CreditText } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../src/components/AppText";
import UpdateCheck from "../../../src/features/updates/UpdateCheck";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="h1" accessibilityRole="header">{title}</AppText>
      {children}
    </View>
  );
}

const linked = (parts: readonly CreditText[]) =>
  parts.map((part, i) =>
    typeof part === "string" ? part : (
      <AppText key={i} tone="accent" accessibilityRole="link" onPress={() => void Linking.openURL(part.url).catch(() => undefined)}>{part.text}</AppText>
    ),
  );

function CreditsScreen() {
  const router = useRouter();
  const performers = useAsync(loadPerformers, []);
  const composers = useAsync(loadComposers, []);
  const portraits = useMemo(
    () => portraitCredits(performers.status === "ready" ? performers.data : [], composers.status === "ready" ? composers.data : []),
    [performers, composers],
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <UpdateCheck />
      <AppText tone="muted">{CREDITS_INTRO}</AppText>
      {CREDIT_SECTIONS.map(({ title, paragraphs }) => (
        <Section key={title} title={title}>
          {paragraphs.map((parts, i) => <AppText key={i} tone="translation-ink">{linked(parts)}</AppText>)}
        </Section>
      ))}
      {portraits.length > 0 && (
        <Section title="Portraits">
          <AppText tone="translation-ink">{PORTRAITS_INTRO}</AppText>
          {portraits.map((p) => (
            <AppText key={p.id} tone="translation-ink">
              <AppText tone="accent" accessibilityRole="link" onPress={() => router.push(p.to as Href)}>{p.name}</AppText>
              {" — "}
              {linked(portraitCreditLine(p.credit))}
            </AppText>
          ))}
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space(4), paddingBottom: space(8), gap: space(4) },
  section: { marginTop: space(4), gap: space(3) },
});

export default CreditsScreen;
