// apps/mobile/src/features/song/SongRow.tsx
// One song in a list. A tap plays it within that list; the three dots hold everything else. A song with no recording is dimmed and opens its lyrics instead.

import { useRouter } from "expo-router";
import { memo } from "react";

import { usePlayer } from "@acharyasongs/client";
import { countOf, songCredit, stripLeadingNumber, type SongSummary } from "@acharyasongs/core";

import CoverArt from "../../components/CoverArt";
import IconButton from "../../components/IconButton";
import ListRow, { PICTURE_SIZE } from "../../components/ListRow";
import { useTheme } from "../../theme/useTheme";
import { useSongMenu } from "../menu/SongMenu";

interface Props {
  song: SongSummary;
  numbered?: boolean;
  /** Left out, a tap opens the song's page. */
  onPlay?: (slug: string) => void;
  playlistId?: string;
}

function SongRow({ song, numbered = false, onPlay, playlistId }: Props) {
  const router = useRouter();
  const { colors } = useTheme();
  const { current } = usePlayer();
  const openMenu = useSongMenu();
  const plays = song.hasAudio && onPlay !== undefined;
  const title = stripLeadingNumber(song.title);
  // A numbered list is a songbook, whose name is already at the top of the page.
  const credit = numbered ? song.composerName : songCredit(song);
  const menu = () => openMenu({ slug: song.slug, playlistId });
  return (
    <ListRow
      picture={<CoverArt slug={song.slug} theme={song.theme} size={PICTURE_SIZE} />}
      title={numbered ? song.title : title}
      subtitle={[credit, song.hasAudio ? countOf(song.recordingCount, "recording") : "lyrics only"].filter(Boolean).join(" · ")}
      active={current?.songSlug === song.slug}
      action={plays ? "button" : "link"}
      onPress={() => (plays ? onPlay(song.slug) : router.push({ pathname: "/songs/[slug]", params: { slug: song.slug } }))}
      onLongPress={menu}
      trailing={<IconButton icon="more" size={20} color={colors.muted} label={`More for ${title}`} onPress={menu} />}
    />
  );
}

export default memo(SongRow);
