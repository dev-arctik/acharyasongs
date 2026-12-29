// apps/mobile/src/features/playlist/SongCollection.tsx
// A page that is a list of songs to play from the top: a playlist, or the saved songs. The page's colour comes from its first song's cover.

import type { ReactElement, ReactNode } from "react";

import { usePerformers, usePlayCollection } from "@acharyasongs/client";
import { countOf, type QueueSource, type SongSummary } from "@acharyasongs/core";

import PageHeader from "../../components/PageHeader";
import { usePageColor } from "../../theme/useTheme";
import PlayCollectionButton from "../player/PlayCollectionButton";
import SectionedRows, { songRows } from "../song/SectionedRows";

interface Props {
  title: string;
  picture: ReactNode;
  songs: readonly SongSummary[];
  source: QueueSource;
  actions?: ReactNode;
  footer?: ReactElement;
  playlistId?: string;
}

function SongCollection({ title, picture, songs, source, actions, footer, playlistId }: Props) {
  const { performerMap } = usePerformers();
  const play = usePlayCollection({ songs, source, performers: performerMap, order: "as-is" });
  const color = usePageColor(songs[0]?.slug ?? null, songs[0]?.theme);
  return (
    <SectionedRows
      header={<PageHeader picture={picture} title={title} facts={countOf(songs.length, "song")} color={color} actions={actions} play={<PlayCollectionButton play={play} name={title} />} />}
      sections={[{ title: "", data: songRows(songs, { onPlay: (slug) => void play.start(slug), playlistId }) }]}
      footer={footer}
    />
  );
}

export default SongCollection;
