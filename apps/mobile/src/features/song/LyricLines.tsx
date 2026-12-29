// apps/mobile/src/features/song/LyricLines.tsx
// Lyrics set large on a colour, for listening rather than study: no verse numbers, a gap between verses. The song's own page has the numbered text.
// Nothing is highlighted in time with the music, because no recording comes with timings and a wrong line would mislead.

import { StyleSheet, View } from "react-native";

import { TEXT_SCALE, useReaderPrefs } from "@acharyasongs/client";
import type { Song } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { ON_COVER } from "../../theme/useTheme";

interface Props {
  verses: Song["verses"];
  /** Only the first few lines, for a card that opens the rest. */
  lines?: number;
}

function LyricLines({ verses, lines }: Props) {
  const { prefs } = useReaderPrefs();
  if (lines !== undefined) return <AppText variant="h1" numberOfLines={lines} style={styles.line}>{verses.map((v) => v.text).join("\n")}</AppText>;
  const scale = Number(TEXT_SCALE[prefs.textSize]);
  return (
    <View style={styles.verses}>
      {verses.map((verse, i) => <AppText key={`${verse.n}-${i}`} variant="h1" selectable scale={scale} style={styles.line}>{verse.text}</AppText>)}
    </View>
  );
}

const styles = StyleSheet.create({
  verses: { gap: space(8) },
  line: { color: ON_COVER },
});

export default LyricLines;
