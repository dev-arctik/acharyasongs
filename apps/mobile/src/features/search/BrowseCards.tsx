// apps/mobile/src/features/search/BrowseCards.tsx
// What the search page shows before anything is typed: every way into the collection, as coloured cards with a painted cover in the corner.

import { useRouter, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { useSongColor } from "@acharyasongs/client";
import type { SongTheme } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import CoverArt from "../../components/CoverArt";
import { ON_COVER, useTheme } from "../../theme/useTheme";

const ART = 76;

const list = (id: string): Href => ({ pathname: "/collections/[id]", params: { id } });

/** `cover` is the song whose painting the card wears. The colour comes from a theme instead, because most paintings are warm and eight brown cards look alike. */
const DOORS: readonly { title: string; to: Href; cover: string; theme: SongTheme }[] = [
  { title: "Temple songs", to: list("temple-songs"), cover: "samsara-davanala-lidha-loka", theme: "lamp" },
  { title: "Prayers", to: list("prayers"), cover: "kunti-maharani-prayers", theme: "lotus" },
  { title: "Ashtakams", to: list("ashtakams"), cover: "namamisvaram-saccidananda-rupam", theme: "dawn" },
  { title: "Pranama mantras", to: list("pranama-mantras"), cover: "mangalacarana-full", theme: "guru" },
  { title: "Gita and slokas", to: list("slokas"), cover: "bhishma-stuti", theme: "kirtan" },
  { title: "Singers", to: "/performers", cover: "gay-gora-madhura-sware", theme: "night" },
  { title: "Acaryas", to: "/composers", cover: "ohe-vaisnava-thakura", theme: "grove" },
  { title: "Songbooks", to: "/books", cover: "jaya-radha-madhava", theme: "river" },
];

function Door({ title, to, cover, theme }: (typeof DOORS)[number]) {
  const router = useRouter();
  const { colors } = useTheme();
  const color = useSongColor(title, theme);
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={title} onPress={() => router.navigate(to)} style={[styles.card, { backgroundColor: color ?? colors["surface-raised"] }]}>
      <View style={styles.art}><CoverArt slug={cover} size={ART} /></View>
      <AppText variant="h2" style={styles.title}>{title}</AppText>
    </Pressable>
  );
}

function BrowseCards() {
  return (
    <View style={styles.block}>
      <AppText variant="h2" accessibilityRole="header">Browse</AppText>
      <View style={styles.grid}>{DOORS.map((door) => <Door key={door.title} {...door} />)}</View>
      <AppText variant="caption" tone="muted">Accent marks are optional: “krsna” finds “kṛṣṇa”.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { padding: space(4), gap: space(4) },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: space(3) },
  card: { flexBasis: "45%", flexGrow: 1, minHeight: space(28), padding: space(4), paddingBottom: space(9), gap: 2, borderRadius: radius.md, overflow: "hidden" },
  // Tilted and running off the corner, so it reads as decoration and leaves the words their room.
  art: { position: "absolute", right: -space(4), bottom: -space(3), transform: [{ rotate: "22deg" }] },
  title: { color: ON_COVER },
});

export default BrowseCards;
