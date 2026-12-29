// apps/mobile/src/features/song/VerseList.tsx
// A song's verses, each with its own translation. The pairing comes from packages/core; this file only decides how the result looks.
// A verse whose translation is missing says so. Filling the gap by position would attach the wrong meaning to a verse of scripture, which a reader cannot detect.

import { StyleSheet, View } from "react-native";

import { TEXT_SCALE, useReaderPrefs } from "@acharyasongs/client";
import { pairSong, type Song } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { HAS_TRANSLATIONS } from "../../platform/appInfo";

interface Props {
  song: Pick<Song, "verses" | "translation" | "glossary">;
}

function VerseList({ song }: Props) {
  const { prefs } = useReaderPrefs();
  const scale = Number(TEXT_SCALE[prefs.textSize]);
  const paired = pairSong(song);
  const showTranslation = HAS_TRANSLATIONS && prefs.showTranslation;

  if (paired.rows.length === 0) return <AppText tone="muted">{HAS_TRANSLATIONS ? "This song has no verse text in the source." : "There are no lyrics to show here."}</AppText>;

  return (
    <View style={styles.list}>
      {paired.wholeSongTranslation && showTranslation && (
        <View style={styles.block}>
          <AppText variant="h3" tone="muted" accessibilityRole="header">Translation of the whole song</AppText>
          <AppText selectable variant="translation" tone="translation-ink" scale={scale}>{paired.wholeSongTranslation}</AppText>
        </View>
      )}

      {/* Two rows can share a number, so the key adds the position. */}
      {paired.rows.map((row, i) => (
        <View key={`${row.n}-${i}`} style={styles.block}>
          {row.verse.numbered && <AppText variant="caption" tone="muted">{row.verse.ref ?? row.n}</AppText>}
          <AppText selectable variant="verse" tone="verse-ink" serif scale={scale}>{row.verse.text}</AppText>
          {prefs.showGlossary && row.glossary && <AppText selectable variant="caption" tone="muted" scale={scale}>{row.glossary.text}</AppText>}
          {showTranslation && !paired.wholeSongTranslation && (
            row.translation ? (
              <AppText selectable variant="translation" tone="translation-ink" scale={scale}>{row.translation.text}</AppText>
            ) : (
              <AppText variant="caption" tone="muted">Translation not available</AppText>
            )
          )}
        </View>
      ))}

      {showTranslation && paired.orphanTranslations.length > 0 && (
        <View style={styles.block}>
          <AppText variant="h3" tone="muted" accessibilityRole="header">Further translation</AppText>
          {paired.orphanTranslations.map((t, i) => (
            <AppText key={`${t.n}-${i}`} selectable variant="translation" tone="translation-ink" scale={scale}>
              {t.numbered ? `${t.n}. ${t.text}` : t.text}
            </AppText>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space(8) },
  block: { gap: space(3) },
});

export default VerseList;
