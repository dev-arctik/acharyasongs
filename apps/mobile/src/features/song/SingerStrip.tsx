// apps/mobile/src/features/song/SingerStrip.tsx
// Every voice that sings this song, best match first, as a row to tap. A song here is one composition with many performances, so choosing the voice is a main action, not a menu.

import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { useListener, usePlayer } from "@acharyasongs/client";
import { countOf, explainRank, rankRecordings, recordingLabels, recordingTakes, type Performer, type Recording, type Song } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import SingerPortrait from "../../components/SingerPortrait";
import { useTextGrow } from "../../theme/useTextGrow";
import { useTheme } from "../../theme/useTheme";

const PORTRAIT = 80;
const RING = 3;
const COLUMN = PORTRAIT + RING * 2 + space(2);

interface Props {
  song: Song;
  performers: ReadonlyMap<string, Performer>;
  onPlay: (recording: Recording) => void;
}

function SingerStrip({ song, performers, onPlay }: Props) {
  const { colors } = useTheme();
  // Widens with the phone's text size, or names would break in the middle of a word.
  const width = COLUMN * useTextGrow();
  const { prefs } = useListener();
  const { isCurrent, status, toggle } = usePlayer();

  const ranked = rankRecordings(song.recordings, prefs, { performers, songSlug: song.slug });
  const labels = recordingLabels(song.recordings);
  const takes = recordingTakes(song.recordings);
  // With one voice there is no order to explain.
  const why = ranked.length > 1 ? explainRank(ranked[0]!) : null;

  return (
    <View style={styles.block}>
      <View style={styles.heading}>
        <AppText variant="h2" accessibilityRole="header">{countOf(song.recordings.length, "voice")}</AppText>
        {why && <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.why}>{why}</AppText>}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {ranked.map(({ recording }) => {
          const active = isCurrent(recording.id);
          const label = labels.get(recording.id) ?? recording.performerName;
          const take = takes.get(recording.id) ?? null;
          return (
            <Pressable
              key={recording.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${active && status === "playing" ? "Pause" : "Play"} ${song.title}, sung by ${label}`}
              // The voice already chosen pauses and resumes; any other starts from the beginning.
              onPress={() => (active ? toggle() : onPlay(recording))}
              style={[styles.singer, { width }]}
            >
              <View style={[styles.ring, { borderColor: active ? colors.accent : "transparent" }]}>
                <SingerPortrait id={recording.performerId} name={recording.performerName} photoUrl={performers.get(recording.performerId)?.photoUrl} size={PORTRAIT} />
              </View>
              <AppText variant="caption" tone="muted" numberOfLines={2} style={styles.name}>{recording.performerName}</AppText>
              {/* On its own line: after a long name it would be cut off, and two recordings by one singer would look the same. */}
              {take !== null && <AppText variant="caption" tone="muted">{`Recording ${take}`}</AppText>}
              {active && <AppText variant="caption" tone={status === "error" ? "danger" : "accent"}>{status === "playing" ? "Playing" : status === "error" ? "Couldn’t load" : status === "loading" ? "Loading" : "Paused"}</AppText>}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space(3) },
  heading: { flexDirection: "row", alignItems: "baseline", gap: space(3), paddingHorizontal: space(4) },
  why: { flex: 1 },
  row: { gap: space(3), paddingHorizontal: space(4) },
  singer: { alignItems: "center", gap: space(1) },
  ring: { borderWidth: RING, borderRadius: PORTRAIT, padding: 1 },
  name: { textAlign: "center" },
});

export default SingerStrip;
