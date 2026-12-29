// apps/mobile/app/(tabs)/(search)/search.tsx
// Search as you type: by title, acarya, book or singer, or inside the lyrics. The switch sits by the box, because below sixty results nobody would find it.

import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { useSongSearch } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import Chip from "../../../src/components/Chip";
import Notice from "../../../src/components/Notice";
import RowSkeletons from "../../../src/components/RowSkeletons";
import LyricsResults from "../../../src/features/search/LyricsResults";
import SearchField from "../../../src/features/search/SearchField";
import SectionedRows, { singerRows, songRows } from "../../../src/features/song/SectionedRows";

/** Long enough to skip the letters in between, short enough to feel immediate. */
const TYPING_PAUSE_MS = 200;

function SearchScreen() {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [inLyrics, setInLyrics] = useState(false);
  const found = useSongSearch(query);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(draft), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [draft]);

  const { status, asked, songs, singers, songMap, retry } = found;

  const footer =
    status === "loading" ? <RowSkeletons count={6} />
    : status === "error" ? <Notice tone="danger" message="Could not load the search. Check your connection and try again." onRetry={retry} />
    : !asked ? <Notice message="Accent marks are optional: “krsna” finds “kṛṣṇa”." />
    : songs.length === 0 && singers.length === 0 ? <Notice message={`Nothing is called “${query.trim()}”. It may still be inside the lyrics.`} />
    : undefined;

  return (
    <View style={styles.screen}>
      <SearchField value={draft} onChange={setDraft} />
      <View style={styles.modes}>
        <Chip label="Titles and singers" selected={!inLyrics} onPress={() => setInLyrics(false)} />
        <Chip label="Inside lyrics" selected={inLyrics} onPress={() => setInLyrics(true)} />
      </View>
      {inLyrics && asked && status === "ready" ? (
        <LyricsResults query={query} songMap={songMap} />
      ) : (
        <SectionedRows sections={[{ title: "Singers", data: singerRows(singers) }, { title: "Songs", data: songRows(songs) }]} footer={footer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  modes: { flexDirection: "row", gap: space(2), paddingHorizontal: space(4) },
});

export default SearchScreen;
