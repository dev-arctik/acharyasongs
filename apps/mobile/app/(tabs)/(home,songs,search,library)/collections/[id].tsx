// apps/mobile/app/(tabs)/(home,songs,search,library)/collections/[id].tsx
// A ready-made list: the temple songs, the prayers by canto, the Gita, the ashtakams, the pranama mantras. It plays from the top like a playlist.

import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";

import { useCollection, usePerformers, usePlayCollection } from "@acharyasongs/client";

import AppText from "../../../../src/components/AppText";
import Notice from "../../../../src/components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../../../src/components/PageHeader";
import PageLoading from "../../../../src/components/PageLoading";
import PlayCollectionButton from "../../../../src/features/player/PlayCollectionButton";
import PlaylistPicture from "../../../../src/features/playlist/PlaylistPicture";
import SectionedRows, { songRows } from "../../../../src/features/song/SectionedRows";
import { usePageColor } from "../../../../src/theme/useTheme";

function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { status, collection, sections, retry } = useCollection(id);
  const { performerMap } = usePerformers();
  const songs = useMemo(() => sections.flatMap((s) => s.songs), [sections]);
  const play = usePlayCollection({ songs, source: { kind: "collection", label: collection?.name ?? "", id }, performers: performerMap, order: "as-is" });
  const color = usePageColor(songs[0]?.slug ?? null, songs[0]?.theme);

  if (status === "loading") return <PageLoading />;
  if (status === "error") return <Notice tone="danger" message="Could not load this list. Check your connection and try again." onRetry={retry} />;
  if (!collection) return <Notice message="That list is not in the collection." />;

  const recorded = songs.filter((s) => s.hasAudio).length;
  const header = (
    <PageHeader
      picture={<PlaylistPicture songSlugs={songs.map((s) => s.slug)} size={HEADER_PICTURE_SIZE} />}
      title={collection.name}
      about={<AppText tone="translation-ink">{collection.about}</AppText>}
      facts={recorded === songs.length ? `${songs.length} to listen to` : `${songs.length} in all · ${recorded} to listen to`}
      color={color}
      play={<PlayCollectionButton play={play} name={collection.name} />}
    />
  );
  return <SectionedRows header={header} sections={sections.map(({ title, songs: rows }) => ({ title, data: songRows(rows, { onPlay: (slug) => void play.start(slug) }) }))} />;
}

export default CollectionScreen;
