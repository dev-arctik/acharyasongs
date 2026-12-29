// apps/web/src/routes/SongRoute.tsx
// The song page: a hero you can play from, the voices that sing it, then the text itself.
// Thin — it loads, then composes features.

import { Link, useParams } from "react-router";

import { countOf, pickRecording } from "@acharyasongs/core";
import { CorpusError, loadSong, TEXT_SCALE, useAsync, useListener, usePerformers, usePlayer, useReaderPrefs } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Chip from "../components/selection/Chip";
import CoverArt from "../components/containment/CoverArt";
import SingerStrip from "../features/song/SingerStrip";
import ReaderToolbar from "../features/song/ReaderToolbar";
import VerseList from "../features/verse/VerseList";
import { PlayIcon } from "../components/icons";

function SongSkeleton() {
  return (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <div className="flex gap-4">
        <Skeleton variant="block" width="8rem" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton variant="title" width="80%" />
          <Skeleton width="50%" />
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton width="90%" />
          <Skeleton width="85%" />
          <Skeleton width="60%" />
        </div>
      ))}
    </div>
  );
}

function SongRoute() {
  const { slug = "" } = useParams();
  const song = useAsync(() => loadSong(slug), [slug]);
  const { performers, performerMap } = usePerformers();
  const { prefs, update } = useReaderPrefs();
  const { isLiked, toggleLike, prefs: listenerPrefs } = useListener();
  const { playItem } = usePlayer();

  // Ranking ties break on each singer's recording count, so Play waits for the performer list rather than pick a different voice than the strip shows once it lands.
  const rankingPending = performers.status === "loading";

  if (song.status === "loading") return <SongSkeleton />;

  if (song.status === "error") {
    const notFound = song.error instanceof CorpusError && song.error.notFound;
    return (
      <div className="px-4 pt-6">
        <Banner tone={notFound ? "info" : "danger"}>
          {notFound
            ? "That song is not in the collection."
            : "Could not load this song. Check your connection and try again."}
        </Banner>
      </div>
    );
  }

  if (song.status === "empty") return null;

  const data = song.data;
  const liked = isLiked(data.slug);

  function playBest() {
    const recording = pickRecording(data.recordings, listenerPrefs, { performers: performerMap, songSlug: data.slug });
    if (!recording) return;
    playItem({ recording, songSlug: data.slug, songTitle: data.title, bookName: data.book?.bookName ?? null, theme: data.theme });
  }

  return (
    <article className="reader" style={{ "--reader-scale": TEXT_SCALE[prefs.textSize] } as React.CSSProperties}>
      {/* Hero. The cover tints the wash behind it so every song page feels like its own place. */}
      <header className="relative overflow-hidden px-4 pb-6 pt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-40 blur-3xl"
          style={{ backgroundImage: "radial-gradient(60% 60% at 30% 0%, var(--color-accent), transparent 70%)" }}
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <CoverArt id={data.slug} label={data.title} theme={data.theme} size="xl" className="shadow-raised" />
          <div className="min-w-0">
            {data.book && (
              <Link to={`/books/${data.book.bookId}`} className="text-overline uppercase tracking-wide text-muted hover:text-ink">
                {data.book.bookName}
              </Link>
            )}
            <h1 className="mt-1 font-verse text-hero text-ink">{data.title}</h1>
            <p className="mt-2 text-body text-muted">
              {data.composerId && data.composerName ? (
                <Link to={`/composers/${data.composerId}`} className="font-semibold text-ink hover:underline">
                  {data.composerName}
                </Link>
              ) : (
                (data.reference ?? "Composer unknown")
              )}
              {data.recordings.length > 0 && ` · ${countOf(data.recordings.length, "recording")}`}
              {data.translationMissing && " · lyrics only"}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {data.recordings.length > 0 && (
            <button
              type="button"
              onClick={playBest}
              disabled={rankingPending}
              aria-busy={rankingPending}
              className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-accent px-7 text-h2 text-on-accent transition-transform hover:scale-[1.02] disabled:opacity-50"
            >
              <PlayIcon size="md" /> Play
            </button>
          )}
          <Chip
            selected={liked}
            onClick={() => toggleLike(data.slug, data.recordings.map((r) => r.performerId))}
          >
            {liked ? "Saved" : "Save"}
          </Chip>
        </div>
      </header>

      {data.recordings.length > 0 && (
        <div className="px-4 pb-2">
          <SingerStrip song={data} performers={performerMap} />
        </div>
      )}

      {/* The text. Set on its own panel so the scripture reads as the centre of the page. */}
      {/* The reading column is capped rather than filling the viewport: past roughly 70
          characters the eye loses the line on the return sweep, and these are long
          transliterated lines. The toolbar shares the cap so it stays with its text. */}
      <section className="mt-6 bg-surface px-4 py-8">
        <div className="mx-auto max-w-[68ch]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h2 text-ink">Lyrics &amp; translation</h2>
          <ReaderToolbar prefs={prefs} update={update} hasGlossary={data.glossary.length > 0} />
        </div>
        <VerseList song={data} showTranslation={prefs.showTranslation} showGlossary={prefs.showGlossary} />
        </div>
      </section>
    </article>
  );
}

export default SongRoute;
