// apps/mobile/app/(tabs)/(songs)/songs/index.tsx
// Every song, A to Z. 1,392 rows is too many to scroll through, so the letters across the top jump to their section.

import { Stack } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { loadIndex, useAsync } from "@acharyasongs/client";
import { groupByInitial, type SongSummary } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../../src/components/AppText";
import { ROW_HEIGHT } from "../../../../src/components/ListRow";
import Notice from "../../../../src/components/Notice";
import RowSkeletons from "../../../../src/components/RowSkeletons";
import ShuffleButton from "../../../../src/features/player/ShuffleButton";
import LetterBar from "../../../../src/features/song/LetterBar";
import SongRow from "../../../../src/features/song/SongRow";
import { useTextGrow } from "../../../../src/theme/useTextGrow";

type Row = { kind: "letter"; key: string; label: string; count: number } | { kind: "song"; key: string; song: SongSummary };

const LETTER_HEIGHT = 48;

function SongsScreen() {
  const [attempt, setAttempt] = useState(0);
  const index = useAsync(loadIndex, [attempt], (v) => v.length === 0);
  const list = useRef<FlatList<Row>>(null);
  const grow = useTextGrow();

  const { rows, offsets, letters } = useMemo(() => {
    const rows: Row[] = [];
    const offsets: number[] = [];
    const letters: { label: string; row: number }[] = [];
    let y = 0;
    for (const group of index.status === "ready" ? groupByInitial(index.data) : []) {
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
  }, [index, grow]);

  if (index.status === "loading") return <RowSkeletons count={8} />;
  if (index.status === "error") return <Notice tone="danger" message="Could not load the songs. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />;
  if (index.status === "empty") return <Notice message="There are no songs here yet." />;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerRight: () => <ShuffleButton songs={index.data} source={{ kind: "shuffle", label: "Shuffle" }} /> }} />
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
            <SongRow song={item.song} />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  letter: { flexDirection: "row", alignItems: "flex-end", gap: space(2), paddingHorizontal: space(4), paddingBottom: space(2) },
});

export default SongsScreen;
