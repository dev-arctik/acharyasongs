// apps/mobile/src/features/song/SongRow.tsx
// One song in a list: its picture, title and acarya, and whether there is anything to hear. Opens the lyrics.

import { useRouter } from "expo-router";
import { memo } from "react";

import { countOf, stripLeadingNumber, type SongSummary } from "@acharyasongs/core";

import CoverArt from "../../components/CoverArt";
import ListRow, { PICTURE_SIZE } from "../../components/ListRow";

function SongRow({ song, numbered = false }: { song: SongSummary; numbered?: boolean }) {
  const router = useRouter();
  return (
    <ListRow
      picture={<CoverArt slug={song.slug} theme={song.theme} size={PICTURE_SIZE} />}
      title={numbered ? song.title : stripLeadingNumber(song.title)}
      subtitle={[song.composerName ?? song.bookName, song.hasAudio ? countOf(song.recordingCount, "recording") : "lyrics only"].filter(Boolean).join(" · ")}
      onPress={() => router.push({ pathname: "/songs/[slug]", params: { slug: song.slug } })}
    />
  );
}

export default memo(SongRow);
