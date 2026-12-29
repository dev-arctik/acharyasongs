// apps/mobile/app/(tabs)/(home,songs,search,library)/songs/[slug].tsx
// One song: its cover and who wrote it, the voices that sing it, then the text itself with its translation.

import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { CorpusError, loadSong, useAsync, useListener, usePerformers, usePlayer } from "@acharyasongs/client";
import { countOf, pickRecording, type Recording } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../../src/components/AppText";
import Button from "../../../../src/components/Button";
import Chip from "../../../../src/components/Chip";
import CoverArt from "../../../../src/components/CoverArt";
import Notice from "../../../../src/components/Notice";
import Skeleton from "../../../../src/components/Skeleton";
import ReaderControls from "../../../../src/features/song/ReaderControls";
import SingerStrip from "../../../../src/features/song/SingerStrip";
import VerseList from "../../../../src/features/song/VerseList";
import { HAS_TRANSLATIONS } from "../../../../src/platform/appInfo";
import { useTheme } from "../../../../src/theme/useTheme";

const COVER_SIZE = 200;

function SongScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [attempt, setAttempt] = useState(0);
  const song = useAsync(() => loadSong(slug), [slug, attempt]);
  const { performers, performerMap } = usePerformers();
  const { isLiked, toggleLike, prefs } = useListener();
  const { playItem } = usePlayer();
  const router = useRouter();
  const { colors } = useTheme();

  if (song.status === "loading") {
    return (
      <View style={styles.header}>
        <Skeleton width={COVER_SIZE} height={COVER_SIZE} />
        <Skeleton width="80%" height={40} />
        <Skeleton width="50%" height={16} />
        {[0, 1, 2].map((i) => <Skeleton key={i} width="100%" height={96} />)}
      </View>
    );
  }
  if (song.status === "error") {
    return song.error instanceof CorpusError && song.error.notFound ? (
      <Notice message="That song is not in the collection." />
    ) : (
      <Notice tone="danger" message="Could not load this song. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />
    );
  }
  if (song.status === "empty") return <Notice message="This song has no text." />;

  const data = song.data;
  const liked = isLiked(data.slug);
  const play = (recording: Recording) =>
    playItem({ recording, songSlug: data.slug, songTitle: data.title, bookName: data.book?.bookName ?? null, theme: data.theme });
  const playBest = () => {
    const best = pickRecording(data.recordings, prefs, { performers: performerMap, songSlug: data.slug });
    if (best) play(best);
  };
  const about = [
    data.recordings.length > 0 && countOf(data.recordings.length, "recording"),
    HAS_TRANSLATIONS && data.translationMissing && "lyrics only",
  ].filter(Boolean).join(" · ");

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.header}>
        <CoverArt slug={data.slug} theme={data.theme} size={COVER_SIZE} />
        <View style={styles.naming}>
          {data.book && <AppText variant="caption" tone="muted">{data.book.bookName}</AppText>}
          <AppText variant="hero" serif accessibilityRole="header">{data.title}</AppText>
          {data.composerId ? (
            <Pressable accessibilityRole="link" hitSlop={space(2)} onPress={() => router.push({ pathname: "/composers/[id]", params: { id: data.composerId! } })} style={styles.composer}>
              <AppText tone="accent">{data.composerName}</AppText>
            </Pressable>
          ) : (
            <AppText tone="muted">{data.composerName ?? "Composer unknown"}</AppText>
          )}
          {about !== "" && <AppText variant="caption" tone="muted">{about}</AppText>}
        </View>
        <View style={styles.actions}>
          {/* Ranking breaks ties on the singers list, so Play waits for it rather than pick a different voice than the row below shows first. */}
          {data.recordings.length > 0 && <Button label="Play" accessibilityLabel={`Play ${data.title}`} onPress={playBest} disabled={performers.status === "loading"} />}
          <Chip label={liked ? "Saved" : "Save"} selected={liked} onPress={() => toggleLike(data.slug, data.recordings.map((r) => r.performerId))} />
        </View>
      </View>
      {data.recordings.length > 0 && <SingerStrip song={data} performers={performerMap} onPlay={play} />}
      {/* The text sits on its own panel so the scripture reads as the centre of the page. */}
      <View style={[styles.text, { backgroundColor: colors.surface, paddingBottom: space(10) }]}>
        <ReaderControls hasGlossary={data.glossary.length > 0} />
        <VerseList song={data} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { padding: space(4), gap: space(2) },
  actions: { flexDirection: "row", alignItems: "center", gap: space(3), marginTop: space(3) },
  naming: { marginTop: space(3), gap: space(2) },
  composer: { alignSelf: "flex-start", minHeight: space(8), justifyContent: "center" },
  text: { flexGrow: 1, marginTop: space(4), paddingHorizontal: space(4), paddingTop: space(6), gap: space(6) },
});

export default SongScreen;
