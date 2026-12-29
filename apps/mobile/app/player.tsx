// apps/mobile/app/player.tsx
// The full player, opened from the mini player. Controls used most sit lowest, where the thumb rests: picture, then position, then play, then what is set once and forgotten.

import { useRouter, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { clock, SKIP_SECONDS, usePlayer } from "@acharyasongs/client";
import { stripLeadingNumber } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../src/components/AppText";
import Chip from "../src/components/Chip";
import CoverArt from "../src/components/CoverArt";
import Notice from "../src/components/Notice";
import PlayPauseButton from "../src/features/player/PlayPauseButton";
import SeekBar from "../src/features/player/SeekBar";
import SleepChoices from "../src/features/player/SleepChoices";
import TransportButton from "../src/features/player/TransportButton";

const REPEAT_LABEL = { off: "Repeat", all: "Repeat queue", one: "Repeat this song" } as const;

function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [choosingSleep, setChoosingSleep] = useState(false);
  const { queue, current, error, next, previous, skipBy, canGoNext, sleep, sleepRemaining, toggleRepeat, toggleShuffle } = usePlayer();

  if (!current) return <Notice message="Nothing is playing." />;

  // The player lies over the tabs, so it closes first and the page opens in the tab beneath. `navigate` reuses that page when it is already the one showing.
  const openBeneath = (page: Href) => {
    router.dismiss();
    router.navigate(page);
  };

  // The picture gives up some height to the sleep choices, so they never open below the edge of the screen.
  const artShare = choosingSleep ? 0.28 : 0.4;

  return (
    <ScrollView contentContainerStyle={[styles.screen, { paddingBottom: insets.bottom + space(6) }]}>
      <View style={styles.art}>
        <CoverArt slug={current.songSlug} theme={current.theme} size={Math.min(width - space(12), height * artShare)} />
      </View>

      <View style={styles.naming}>
        <AppText variant="display" serif numberOfLines={2} accessibilityRole="header">{stripLeadingNumber(current.songTitle)}</AppText>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`About ${current.recording.performerName}`}
          hitSlop={space(2)}
          onPress={() => openBeneath({ pathname: "/performers/[id]", params: { id: current.recording.performerId } })}
          style={styles.singer}
        >
          <AppText tone="accent" numberOfLines={1}>{current.recording.performerName}</AppText>
        </Pressable>
      </View>

      <SeekBar />
      {error && <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}

      <View style={styles.transport}>
        <TransportButton shape="previous" label="Previous song" onPress={previous} size={space(14)} />
        <PlayPauseButton size={space(18)} />
        <TransportButton shape="next" label="Next song" onPress={next} disabled={!canGoNext} size={space(14)} />
      </View>

      {choosingSleep ? (
        <SleepChoices onDone={() => setChoosingSleep(false)} />
      ) : (
        <View style={styles.options}>
          <Chip label={`−${SKIP_SECONDS} s`} accessibilityLabel={`Back ${SKIP_SECONDS} seconds`} selected={false} onPress={() => skipBy(-SKIP_SECONDS)} />
          <Chip label={`+${SKIP_SECONDS} s`} accessibilityLabel={`Forward ${SKIP_SECONDS} seconds`} selected={false} onPress={() => skipBy(SKIP_SECONDS)} />
          <Chip label={REPEAT_LABEL[queue.repeat]} selected={queue.repeat !== "off"} onPress={toggleRepeat} />
          {queue.items.length > 1 && <Chip label="Shuffle" selected={queue.shuffled} onPress={toggleShuffle} />}
          <Chip label="Up next" selected={false} onPress={() => router.push("/queue")} />
          <Chip label="Sleep timer" selected={sleep !== null} onPress={() => setChoosingSleep(true)} />
          <Chip label="Lyrics" selected={false} onPress={() => openBeneath({ pathname: "/songs/[slug]", params: { slug: current.songSlug } })} />
        </View>
      )}
      {sleep && (
        <AppText variant="caption" tone="accent" style={styles.centred}>
          {sleep.kind === "end-of-track" ? "Stopping at the end of this song" : `Stopping in ${clock(sleepRemaining ?? 0)}`}
        </AppText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, paddingHorizontal: space(6), gap: space(4) },
  art: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  naming: { gap: space(1) },
  singer: { alignSelf: "flex-start", minHeight: space(8), justifyContent: "center" },
  transport: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space(8) },
  centred: { textAlign: "center" },
  options: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: space(2) },
});

export default PlayerScreen;
