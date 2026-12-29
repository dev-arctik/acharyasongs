// apps/mobile/app/(tabs)/(home)/index.tsx
// The first page: a greeting, quick shuffles, then shelves that start with the listener's own songs. What appears and in what order is decided in packages/core (home.ts), shared with the web.

import { useRouter, type Href } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHome } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../src/components/AppText";
import Button from "../../../src/components/Button";
import Chip from "../../../src/components/Chip";
import Notice from "../../../src/components/Notice";
import Shelf from "../../../src/features/home/Shelf";
import ShelfSkeletons from "../../../src/features/home/ShelfSkeletons";
import { useLyricsShuffle } from "../../../src/features/player/useLyricsShuffle";
import UpdateBanner from "../../../src/features/updates/UpdateBanner";

const ABOUT: Href = "/credits";

function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [now] = useState(() => new Date());
  const { shuffle, pending, ready, bySinger } = useLyricsShuffle();
  const { greeting, shuffles, shelves, status, retry } = useHome(bySinger, now);
  const [main, ...others] = shuffles;
  const busy = pending !== null || !ready;

  const header = (
    <View style={styles.header}>
      <AppText variant="hero" accessibilityRole="header">{greeting}</AppText>
      <UpdateBanner />
      {status === "ready" && main && (
        <View style={styles.shuffles}>
          <Button label={pending === main.source.label ? "Starting…" : main.text} disabled={busy} onPress={() => void shuffle(main.songs, main.source)} />
          {others.map(({ text, songs, source }) => (
            <Chip key={text} label={pending === source.label ? "Starting…" : text} accessibilityLabel={`Shuffle: ${text}`} selected={false} disabled={busy} onPress={() => void shuffle(songs, source)} />
          ))}
        </View>
      )}
    </View>
  );

  const footer =
    status === "loading" ? <ShelfSkeletons />
    : status === "error" ? <Notice tone="danger" message="Could not load the collection. Check your connection and try again." onRetry={retry} />
    : status === "empty" ? <Notice message="No songs are available yet." />
    : (
      <Pressable accessibilityRole="link" onPress={() => router.push(ABOUT)} style={styles.about}>
        <AppText tone="muted">About and credits</AppText>
      </Pressable>
    );

  return (
    <FlatList
      data={status === "ready" ? shelves : []}
      keyExtractor={(shelf) => shelf.title}
      renderItem={({ item }) => <Shelf {...item} />}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      // Two shelves fill the first screen; the rest are drawn as they come near.
      initialNumToRender={3}
      windowSize={5}
      // No title bar here, so the page itself has to stay clear of the clock and battery.
      style={{ marginTop: insets.top }}
    />
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: space(4), paddingHorizontal: space(4), gap: space(4) },
  shuffles: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space(3) },
  about: { minHeight: space(12), justifyContent: "center", paddingHorizontal: space(4), marginVertical: space(6) },
});

export default HomeScreen;
