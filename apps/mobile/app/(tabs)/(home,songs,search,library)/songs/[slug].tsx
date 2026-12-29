// apps/mobile/app/(tabs)/(home,songs,search,library)/songs/[slug].tsx
// One song: its cover and who wrote it, the voices that sing it, then the text itself.

import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { CorpusError, loadSong, useAsync, usePerformers, usePlayer, usePlaySong } from "@acharyasongs/client";
import { countOf, type Recording } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../../src/components/AppText";
import CoverArt from "../../../../src/components/CoverArt";
import IconButton from "../../../../src/components/IconButton";
import Notice from "../../../../src/components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../../../src/components/PageHeader";
import PageLoading from "../../../../src/components/PageLoading";
import { useSongMenu } from "../../../../src/features/menu/SongMenu";
import ReaderControls from "../../../../src/features/song/ReaderControls";
import SaveButton from "../../../../src/features/song/SaveButton";
import SingerStrip from "../../../../src/features/song/SingerStrip";
import VerseList from "../../../../src/features/song/VerseList";
import { HAS_TRANSLATIONS } from "../../../../src/platform/appInfo";
import { usePageColor, useTheme } from "../../../../src/theme/useTheme";

function SongScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [attempt, setAttempt] = useState(0);
  const song = useAsync(() => loadSong(slug), [slug, attempt]);
  const { performers, performerMap } = usePerformers();
  const { current, status: playerStatus, toggle, switchVoice } = usePlayer();
  const playSong = usePlaySong();
  const openMenu = useSongMenu();
  const color = usePageColor(slug, song.status === "ready" ? song.data.theme : undefined);
  const router = useRouter();
  const { colors } = useTheme();

  if (song.status === "loading") return <PageLoading />;
  if (song.status === "error") {
    return song.error instanceof CorpusError && song.error.notFound ? (
      <Notice message="That song is not in the collection." />
    ) : (
      <Notice tone="danger" message="Could not load this song. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />
    );
  }
  if (song.status === "empty") return <Notice message="This song has no text." />;

  const data = song.data;
  const isOn = current?.songSlug === data.slug;
  const playing = isOn && playerStatus === "playing";
  // The song already playing only changes its singer, so a playlist around it is not lost.
  const playVoice = (recording: Recording) => (isOn ? switchVoice(recording) : playSong(data.slug, recording));
  const about = [
    data.recordings.length > 0 && countOf(data.recordings.length, "recording"),
    HAS_TRANSLATIONS && data.translationMissing && "lyrics only",
  ].filter(Boolean).join(" · ");

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <PageHeader
        picture={<CoverArt slug={data.slug} theme={data.theme} size={HEADER_PICTURE_SIZE} />}
        title={data.title}
        serif
        color={color}
        facts={
          <>
            {data.composerId ? (
              <Pressable accessibilityRole="link" hitSlop={space(2)} onPress={() => router.push({ pathname: "/composers/[id]", params: { id: data.composerId! } })} style={styles.composer}>
                <AppText variant="h3">{data.composerName}</AppText>
              </Pressable>
            ) : (
              <AppText tone="translation-ink">{data.composerName ?? data.reference ?? "Composer unknown"}</AppText>
            )}
            {(data.book || about !== "") && <AppText variant="caption" tone="translation-ink">{[data.book?.bookName, about].filter(Boolean).join(" · ")}</AppText>}
          </>
        }
        actions={
          <>
            <SaveButton slug={data.slug} title={data.title} />
            <IconButton icon="more" label={`More for ${data.title}`} color={colors.muted} onPress={() => openMenu({ slug: data.slug })} />
          </>
        }
        play={data.recordings.length > 0 && (
          <IconButton icon={playing ? "pause" : "play"} label={`${playing ? "Pause" : "Play"} ${data.title}`} disabled={performers.status === "loading"} onPress={() => (isOn ? toggle() : playSong(data.slug))} size={26} disc={{ color: colors.accent, diameter: space(14) }} />
        )}
      />
      {data.recordings.length > 0 && <SingerStrip song={data} performers={performerMap} onPlay={playVoice} />}
      {/* The text sits on its own panel so the scripture reads as the centre of the page. */}
      <View style={[styles.text, { backgroundColor: colors.surface, paddingBottom: space(10) }]}>
        <ReaderControls hasGlossary={data.glossary.length > 0} />
        <VerseList song={data} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  composer: { alignSelf: "flex-start", minHeight: space(8), justifyContent: "center" },
  text: { flexGrow: 1, marginTop: space(4), paddingHorizontal: space(4), paddingTop: space(6), gap: space(6) },
});

export default SongScreen;
