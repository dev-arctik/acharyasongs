// apps/mobile/app/(tabs)/(home,songs,search,library)/playlists/[id]/add.tsx
// Fill a playlist: search, and tap the plus beside each song. Before a search it offers what the listener saved and played, then a selection that changes each day.

import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { useListener, useSongMap, useSongSearch } from "@acharyasongs/client";
import { isMixable, pickRows, sampleForDay, songCredit, stripLeadingNumber, type SongSummary } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import CoverArt from "../../../../../src/components/CoverArt";
import IconButton from "../../../../../src/components/IconButton";
import ListRow, { PICTURE_SIZE } from "../../../../../src/components/ListRow";
import Notice from "../../../../../src/components/Notice";
import RowSkeletons from "../../../../../src/components/RowSkeletons";
import SearchField from "../../../../../src/features/search/SearchField";
import { useSearchDraft } from "../../../../../src/features/search/useSearchDraft";
import { useTheme } from "../../../../../src/theme/useTheme";

const SUGGESTIONS = 30;

function AddSongsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { state, addToPlaylist, removeFromPlaylist } = useListener();
  const { songMap } = useSongMap();
  const { draft, setDraft, query } = useSearchDraft();
  const { status, asked, songs: found, retry } = useSongSearch(query);
  const [today] = useState(() => new Date().getDate());

  const suggested = useMemo(() => {
    const playable = [...songMap.values()].filter(isMixable);
    const known = pickRows([...state.recentSongSlugs, ...state.likedSongSlugs], songMap).filter((s) => s.hasAudio);
    return [...new Set([...known, ...sampleForDay(playable, SUGGESTIONS, today)])].slice(0, SUGGESTIONS);
    // Fixed while the page is open, or a row would move from under the thumb.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songMap, today]);

  const playlist = state.playlists.find((p) => p.id === id);
  if (!playlist) return <Notice message="That playlist is not here any more." />;

  // A playlist is for listening, so songs with nothing to hear are left out.
  const rows = asked ? found.filter((s) => s.hasAudio) : suggested;
  const footer =
    status === "loading" ? <RowSkeletons count={6} />
    : status === "error" ? <Notice tone="danger" message="Could not load the search. Check your connection and try again." onRetry={retry} />
    : rows.length === 0 ? <Notice message={`No recording is called “${query.trim()}”.`} />
    : undefined;

  const renderItem = ({ item }: { item: SongSummary }) => {
    const holds = playlist.songSlugs.includes(item.slug);
    const title = stripLeadingNumber(item.title);
    const toggle = () => (holds ? removeFromPlaylist : addToPlaylist)(id, item.slug);
    return (
      <ListRow
        picture={<CoverArt slug={item.slug} theme={item.theme} size={PICTURE_SIZE} />}
        title={title}
        subtitle={songCredit(item) ?? ""}
        action="button"
        onPress={toggle}
        trailing={<IconButton icon={holds ? "saved" : "save"} color={holds ? colors.accent : colors.ink} label={holds ? `Remove ${title}` : `Add ${title}`} onPress={toggle} />}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <SearchField value={draft} onChange={setDraft} />
      <FlatList data={rows} keyExtractor={(s) => s.slug} renderItem={renderItem} extraData={playlist} ListFooterComponent={footer} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: space(6) }} />
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });

export default AddSongsScreen;
