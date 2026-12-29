// apps/mobile/app/player.tsx
// The full player, opened from the mini player. The first screenful is the picture and the controls; the lyrics, the other voices and the singer follow below it.

import { useRouter, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { clock, loadSong, useAsync, usePerformers, usePlayer, useSongColor } from "@acharyasongs/client";
import { describeSource, stripLeadingNumber } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../src/components/AppText";
import CoverArt from "../src/components/CoverArt";
import IconButton from "../src/components/IconButton";
import Notice from "../src/components/Notice";
import { useSongMenu } from "../src/features/menu/SongMenu";
import LyricsCard from "../src/features/player/LyricsCard";
import PlayPauseButton from "../src/features/player/PlayPauseButton";
import SeekBar from "../src/features/player/SeekBar";
import ShuffleButton from "../src/features/player/ShuffleButton";
import SingerCard from "../src/features/player/SingerCard";
import SleepSheet from "../src/features/player/SleepChoices";
import SaveButton from "../src/features/song/SaveButton";
import SingerStrip from "../src/features/song/SingerStrip";
import { fadeFrom, usePageColor, useTheme } from "../src/theme/useTheme";

const REPEAT_LABEL = { off: "Repeat, off", all: "Repeat, whole list", one: "Repeat, this song" } as const;
/** How much of the lyrics card shows under the controls, so it is plain there is more below. */
const PEEK = space(14);

function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { colors } = useTheme();
  const openMenu = useSongMenu();
  const { performerMap } = usePerformers();
  const [choosingSleep, setChoosingSleep] = useState(false);
  const { queue, current, error, next, previous, canGoNext, sleep, sleepRemaining, toggleRepeat, switchVoice } = usePlayer();
  const slug = current?.songSlug ?? null;
  const song = useAsync(() => (slug ? loadSong(slug) : Promise.reject(new Error("Nothing is playing"))), [slug]);
  const pageColor = usePageColor(slug, current?.theme);
  const cardColor = useSongColor(slug, current?.theme);

  if (!current) return <Notice message="Nothing is playing." />;

  // The player lies over the tabs, so it closes first and the page opens in the tab beneath. `navigate` reuses that page when it is already the one showing.
  const openBeneath = (page: Href) => {
    router.dismiss();
    router.navigate(page);
  };
  const openSinger = () => openBeneath({ pathname: "/performers/[id]", params: { id: current.recording.performerId } });

  const source = queue.source && describeSource(queue.source);
  const singer = performerMap.get(current.recording.performerId);
  // The song that has loaded can be the last one for a moment after the queue moves on.
  const loaded = song.status === "ready" && song.data.slug === slug ? song.data : null;

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space(6), gap: space(6) }}>
        <View style={[styles.first, { minHeight: height - PEEK, paddingTop: insets.top + space(1) }, fadeFrom(pageColor, colors.canvas)]}>
          <View style={styles.bar}>
            <IconButton icon="down" label="Close the player" onPress={() => router.back()} />
            <View style={styles.source}>
              {source && <AppText variant="caption" tone="translation-ink" numberOfLines={1}>{source.from}</AppText>}
              {source?.name && <AppText variant="caption" numberOfLines={1} style={styles.sourceName}>{source.name}</AppText>}
            </View>
            <IconButton icon="more" label="More for this song" onPress={() => openMenu({ slug: current.songSlug, singerId: current.recording.performerId, leave: openBeneath })} />
          </View>

          <View style={styles.art}>
            <CoverArt slug={current.songSlug} theme={current.theme} size={Math.min(width - space(12), height * 0.44)} />
          </View>

          <View style={styles.naming}>
            <View style={styles.names}>
              <AppText variant="h1" numberOfLines={2} accessibilityRole="header">{stripLeadingNumber(current.songTitle)}</AppText>
              <Pressable accessibilityRole="link" accessibilityLabel={`About ${current.recording.performerName}`} hitSlop={space(3)} onPress={openSinger} style={styles.singer}>
                <AppText tone="translation-ink" numberOfLines={1}>{current.recording.performerName}</AppText>
              </Pressable>
            </View>
            <SaveButton slug={current.songSlug} title={current.songTitle} />
          </View>

          <View>
            <SeekBar />
            {error && <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}
          </View>

          <View style={styles.transport}>
            <ShuffleButton />
            <IconButton icon="previous" label="Previous song" onPress={previous} size={32} />
            <PlayPauseButton diameter={space(16)} />
            <IconButton icon="next" label="Next song" onPress={next} disabled={!canGoNext} size={32} />
            <IconButton icon={queue.repeat === "one" ? "repeat-one" : "repeat"} label={REPEAT_LABEL[queue.repeat]} on={queue.repeat !== "off"} onPress={toggleRepeat} />
          </View>

          <View style={styles.extras}>
            <IconButton icon="timer" label={sleep ? "Sleep timer, on" : "Sleep timer"} on={sleep !== null} size={22} onPress={() => setChoosingSleep(true)} />
            {sleep && <AppText variant="caption" tone="accent" style={styles.sleep}>{sleep.kind === "end-of-track" ? "Stops after this song" : clock(sleepRemaining ?? 0)}</AppText>}
            <IconButton icon="queue" label="Up next" size={22} onPress={() => router.push("/queue")} />
          </View>
        </View>

        {loaded && <LyricsCard song={loaded} color={cardColor ?? colors["surface-raised"]} />}
        {loaded && loaded.recordings.length > 1 && <SingerStrip song={loaded} performers={performerMap} onPlay={switchVoice} />}
        {singer && <SingerCard singer={singer} onOpen={openSinger} />}
        <SleepSheet open={choosingSleep} onClose={() => setChoosingSleep(false)} />
      </ScrollView>
      {/* Keeps the clock and battery readable once the page is scrolled beneath them. */}
      <View pointerEvents="none" style={[styles.statusBar, { height: insets.top, backgroundColor: pageColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  statusBar: { position: "absolute", top: 0, left: 0, right: 0 },
  first: { paddingHorizontal: space(6), gap: space(3) },
  bar: { flexDirection: "row", alignItems: "center", marginHorizontal: -space(3) },
  source: { flex: 1, alignItems: "center" },
  sourceName: { fontWeight: "700" },
  art: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: space(2) },
  naming: { flexDirection: "row", alignItems: "center", gap: space(2), marginRight: -space(3) },
  names: { flex: 1, gap: 2 },
  singer: { alignSelf: "flex-start" },
  transport: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -space(3) },
  extras: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginHorizontal: -space(3) },
  sleep: { flex: 1 },
});

export default PlayerScreen;
