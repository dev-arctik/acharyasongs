// apps/mobile/src/features/search/LyricsResults.tsx
// Songs with every searched word somewhere in their verses or translation. The index behind it is large, so mounting this is what starts the download.

import { useLyricsMatches, usePlaySong, type SongSearch } from "@acharyasongs/client";

import Notice from "../../components/Notice";
import RowSkeletons from "../../components/RowSkeletons";
import { HAS_TRANSLATIONS } from "../../platform/appInfo";
import SectionedRows, { songRows } from "../song/SectionedRows";

interface Props {
  query: string;
  songMap: SongSearch["songMap"];
}

/** Nothing is left out: on the phone these results replace the title matches rather than follow them. */
const NONE: ReadonlySet<string> = new Set();

function LyricsResults({ query, songMap }: Props) {
  const { status, songs, retry } = useLyricsMatches(query, songMap, NONE);
  const playSong = usePlaySong();
  const footer =
    status === "loading" ? <RowSkeletons count={6} />
    : status === "error" ? <Notice tone="danger" message="Could not load the lyrics search. Check your connection and try again." onRetry={retry} />
    : songs.length === 0 ? <Notice message={`No verse ${HAS_TRANSLATIONS ? "or translation " : ""}has “${query.trim()}” in it.`} />
    : undefined;
  return <SectionedRows sections={[{ title: "Inside the lyrics", data: songRows(songs, { onPlay: playSong }) }]} footer={footer} />;
}

export default LyricsResults;
