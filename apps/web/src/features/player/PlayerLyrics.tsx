// apps/web/src/features/player/PlayerLyrics.tsx
// The lyrics of whatever is playing, inside the player.
//
// This is the feature the app exists for. Every listening app bolts lyrics on as a secondary
// panel; here the text is the primary artefact and the audio is one of fifteen ways to hear it,
// so the lyrics view is a peer of the artwork rather than something buried behind it.
//
// There is no timing data in the corpus, so nothing is highlighted line by line. Pretending to
// sync would put the wrong line under the reader's eye, which is worse than not syncing at all.

import { Link } from "react-router";

import Banner from "../../components/communication/Banner";
import Skeleton from "../../components/communication/Skeleton";
import { loadSong, TEXT_SCALE, useAsync, useReaderPrefs } from "@acharyasongs/client";
import VerseList from "../verse/VerseList";

interface Props {
  songSlug: string;
  onNavigate: () => void;
}

function PlayerLyrics({ songSlug, onNavigate }: Props) {
  const song = useAsync(() => loadSong(songSlug), [songSlug]);
  const { prefs } = useReaderPrefs();

  if (song.status === "loading") {
    return (
      <div className="flex flex-col gap-3 px-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} width={`${90 - i * 7}%`} />
        ))}
      </div>
    );
  }

  if (song.status !== "ready") {
    return <Banner tone="danger">Could not load the lyrics for this song.</Banner>;
  }

  if (song.data.verses.length === 0) {
    return <Banner>This song has no verse text in the source.</Banner>;
  }

  return (
    <div
      className="reader min-h-0 flex-1 overflow-y-auto px-1"
      style={{ "--reader-scale": TEXT_SCALE[prefs.textSize] } as React.CSSProperties}
    >
      <VerseList song={song.data} showTranslation={prefs.showTranslation} showGlossary={false} />
      <Link
        to={`/songs/${songSlug}`}
        onClick={onNavigate}
        className="mt-8 mb-2 inline-block text-caption text-accent hover:underline"
      >
        Open the full song
      </Link>
    </div>
  );
}

export default PlayerLyrics;
