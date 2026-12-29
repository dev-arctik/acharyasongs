// apps/mobile/app/(tabs)/(songs)/songs/index.tsx
// Every song, A to Z, opening on the ones that can be played; the rest are lyrics to read. The letters across the top jump to their section.

import { useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { loadIndex, useAsync, usePerformers, usePlayCollection } from "@acharyasongs/client";
import { groupByInitial, isMixable, type SongSummary } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../../src/components/AppText";
import Chip from "../../../../src/components/Chip";
import { ROW_HEIGHT } from "../../../../src/components/ListRow";
import Notice from "../../../../src/components/Notice";
import RowSkeletons from "../../../../src/components/RowSkeletons";
import PlayCollectionButton from "../../../../src/features/player/PlayCollectionButton";
import LetterBar from "../../../../src/features/song/LetterBar";
import SongRow from "../../../../src/features/song/SongRow";
import { useTextGrow } from "../../../../src/theme/useTextGrow";

type Row = { kind: "letter"; key: string; label: string; count: number } | { kind: "song"; key: string; song: SongSummary };

const LETTER_HEIGHT = 48;

function SongsScreen() {
  const [attempt, setAttempt] = useState(0);
  const index = useAsync(loadIndex, [attempt], (v) => v.length === 0);
  const [withLyricsOnly, setWithLyricsOnly] = useState(false);
  const { performerMap } = usePerformers();
  const list = useRef<FlatList<Row>>(null);
  const grow = useTextGrow();

  const groups = useMemo(() => groupByInitial(index.status === "ready" ? index.data.filter((s) => (withLyricsOnly ? s.kind === "song" : isMixable(s))) : []), [index, withLyricsOnly]);
  const songs = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const play = usePlayCollection({ songs, source: { kind: "songs", label: "All songs" }, performers: performerMap, order: "as-is" });

  const { rows, offsets, letters } = useMemo(() => {
    const rows: Row[] = [];
    const offsets: number[] = [];
    const letters: { label: string; row: number }[] = [];
    let y = 0;
    for (const group of groups) {
      letters.push({ label: group.label, row: rows.length });
      rows.push({ kind: "letter", key: `letter-${group.key}`, label: group.label, count: group.items.length });
      offsets.push(y);
      y += LETTER_HEIGHT * grow;
      for (const song of group.items) {
        rows.push({ kind: "song", key: song.slug, song });
        offsets.push(y);
        y += ROW_HEIGHT * grow;
      }
    }
    return { rows, offsets, letters };
  }, [groups, grow]);

  if (index.status === "loading") return <RowSkeletons count={8} />;
  if (index.status === "error") return <Notice tone="danger" message="Could not load the songs. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />;
  if (index.status === "empty") return <Notice message="There are no songs here yet." />;

  return (
    <View style={styles.screen}>
      <View style={styles.which}>
        <Chip label="To listen" selected={!withLyricsOnly} onPress={() => setWithLyricsOnly(false)} />
        <Chip label="All lyrics" selected={withLyricsOnly} onPress={() => setWithLyricsOnly(true)} />
        <View style={styles.play}><PlayCollectionButton play={play} name="all songs" /></View>
      </View>
      <LetterBar letters={letters} onPick={(row) => list.current?.scrollToOffset({ offset: offsets[row]!, animated: false })} />
      <FlatList
        ref={list}
        data={rows}
        keyExtractor={(row) => row.key}
        getItemLayout={(_, i) => ({ index: i, offset: offsets[i]!, length: (rows[i]!.kind === "letter" ? LETTER_HEIGHT : ROW_HEIGHT) * grow })}
        contentContainerStyle={{ paddingBottom: space(4) }}
        renderItem={({ item }) =>
          item.kind === "letter" ? (
            <View accessibilityRole="header" style={[styles.letter, { height: LETTER_HEIGHT * grow }]}>
              <AppText variant="h1">{item.label}</AppText>
              <AppText variant="caption" tone="faint">{item.count}</AppText>
            </View>
          ) : (
            <SongRow song={item.song} onPlay={(slug) => void play.start(slug)} />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  which: { flexDirection: "row", alignItems: "center", gap: space(2), paddingHorizontal: space(4), paddingBottom: space(2) },
  play: { flex: 1, alignItems: "flex-end" },
  letter: { flexDirection: "row", alignItems: "flex-end", gap: space(2), paddingHorizontal: space(4), paddingBottom: space(2) },
});

export default SongsScreen;
