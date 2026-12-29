// apps/mobile/app/(tabs)/(search)/search.tsx
// Search as you type: by title, acarya, book or singer, or inside the lyrics. The switch sits by the box, because below sixty results nobody would find it.

import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { usePlaySong, useSongSearch } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import Chip from "../../../src/components/Chip";
import Notice from "../../../src/components/Notice";
import RowSkeletons from "../../../src/components/RowSkeletons";
import BrowseCards from "../../../src/features/search/BrowseCards";
import LyricsResults from "../../../src/features/search/LyricsResults";
import SearchField from "../../../src/features/search/SearchField";
import { useSearchDraft } from "../../../src/features/search/useSearchDraft";
import SectionedRows, { singerRows, songRows } from "../../../src/features/song/SectionedRows";

function SearchScreen() {
  const { draft, setDraft, query } = useSearchDraft();
  const playSong = usePlaySong();
  const [inLyrics, setInLyrics] = useState(false);
  const found = useSongSearch(query);

  const { status, asked, songs, groups, singers, songMap, retry } = found;

  const footer =
    status === "loading" ? <RowSkeletons count={6} />
    : status === "error" ? <Notice tone="danger" message="Could not load the search. Check your connection and try again." onRetry={retry} />
    : !asked ? <BrowseCards />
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
        <SectionedRows
          sections={[
            { title: "Singers", data: singerRows(singers) },
            { title: "Songs", data: songRows(groups.songs, { onPlay: playSong }) },
            { title: "Prayers and slokas", data: songRows(groups.prayers, { onPlay: playSong }) },
            { title: "Lyrics to read", data: songRows(groups.lyricsOnly) },
          ]}
          footer={footer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  modes: { flexDirection: "row", gap: space(2), paddingHorizontal: space(4) },
});

export default SearchScreen;
