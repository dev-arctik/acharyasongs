// apps/web/src/features/song/TrackRow.tsx
// A song in a list, in the shape a listening app uses: position, cover, title, context, and a
// play control that appears where the number was. Used by search, books, singers and acaryas.

import { Link, useNavigate } from "react-router";

import { pickRecording, stripLeadingNumber, type Performer, type SongSummary } from "@acharyasongs/core";
import { loadSong, useListener, usePlayer } from "@acharyasongs/client";

import CoverArt from "../../components/containment/CoverArt";
import { PlayIcon } from "../../components/icons";

interface Props {
  song: SongSummary;
  index?: number;
  performers?: ReadonlyMap<string, Performer>;
  /**
   * Drop the "4. " that two thirds of titles carry. That number is the song's position in its
   * songbook chapter, so it belongs on a book page and is noise anywhere sorted by title.
   */
  stripTitleNumber?: boolean;
}

function TrackRow({ song, index, performers, stripTitleNumber = false }: Props) {
  const { prefs } = useListener();
  const { playItem, current } = usePlayer();
  const navigate = useNavigate();
  const active = current?.songSlug === song.slug;
  const title = stripTitleNumber ? stripLeadingNumber(song.title) : song.title;

  async function playIt(e: React.MouseEvent) {
    e.preventDefault();
    let full;
    try {
      full = await loadSong(song.slug);
    } catch {
      // The song page has its own error and not-found states; a dead tap with an unhandled rejection had none.
      navigate(`/songs/${song.slug}`);
      return;
    }
    const recording = pickRecording(full.recordings, prefs, { performers: performers ?? new Map(), songSlug: full.slug });
    if (!recording) {
      navigate(`/songs/${song.slug}`);
      return;
    }
    playItem({ recording, songSlug: full.slug, songTitle: full.title, bookName: full.book?.bookName ?? null, theme: full.theme });
  }

  const meta = [song.composerName, song.reference, song.bookName].filter(Boolean).join(" · ");

  // The link and the play button are siblings: a <button> inside an <a> is invalid nesting, and it put "Play …" into the link's name.
  // The title link's ::after stretches over the whole row so the row stays one big target, and the button sits above it.
  return (
    <li className="group relative flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover">
      {index !== undefined && (
        <span className="w-5 shrink-0 text-right tabular-nums text-caption text-faint group-hover:invisible">
          {index}
        </span>
      )}

      <span className="relative shrink-0">
        <CoverArt id={song.slug} label={title} theme={song.theme} size="sm" />
        {song.hasAudio && (
          // Hidden where there is no hover (phones): invisible there, it swallowed taps on the art that meant "open the song".
          <button
            type="button"
            onClick={(e) => void playIt(e)}
            aria-label={`Play ${title}`}
            className="absolute inset-0 z-10 grid place-items-center rounded-md bg-canvas/60 text-ink opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden"
          >
            <PlayIcon size="sm" />
          </button>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <Link
          to={`/songs/${song.slug}`}
          className={`block truncate text-h2 after:absolute after:inset-0 after:rounded-md ${active ? "text-accent" : "text-ink"}`}
        >
          {title}
        </Link>
        {meta && <span className="block truncate text-caption text-muted">{meta}</span>}
      </span>

      <span className="shrink-0 text-caption text-faint">
        {song.recordingCount > 0 ? song.recordingCount : "Lyrics only"}
      </span>
    </li>
  );
}

export default TrackRow;
