// apps/web/src/routes/MoodRoute.tsx
// One mood: what it is, Play (the listener's favourites first) and Shuffle, then its songs.
// Shaped like a singer or acarya page on purpose, so a mood is just another collection to play.

import { useMemo } from "react";
import { useParams } from "react-router";

import { countOf, moodFor, songsInMood } from "@acharyasongs/core";
import { loadIndex, useAsync, usePerformers } from "@acharyasongs/client";

import Button from "../components/actions/Button";
import Banner from "../components/communication/Banner";
import { ShuffleIcon } from "../components/icons";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import { useQuickShuffle } from "../features/player/useQuickShuffle";
import PageHero from "../features/shared/PageHero";
import SongListSection from "../features/song/SongListSection";

function MoodRoute() {
  const { theme = "" } = useParams();
  const mood = moodFor(theme);
  const index = useAsync(loadIndex, []);
  const { performerMap } = usePerformers();
  const { shuffle, pending, ready } = useQuickShuffle();

  const songs = useMemo(() => (index.status === "ready" && mood ? songsInMood(index.data, mood.theme) : []), [index, mood]);

  if (!mood) return <div className="px-4 pt-8"><Banner>That mood is not in the collection.</Banner></div>;

  const status = index.status === "error" ? "error" : index.status === "ready" ? "ready" : "loading";
  const source = { kind: "mood", label: mood.label } as const;

  return (
    <div>
      <PageHero
        id={`mood-${mood.theme}`}
        kind="Mood"
        title={mood.label}
        artKind="song"
        theme={mood.theme}
        meta={status === "ready" ? countOf(songs.length, "song") : undefined}
        description={<p className="text-body text-muted">{mood.blurb}</p>}
        actions={
          songs.length > 0 && (
            <>
              <PlayCollectionButton songs={songs} source={source} performers={performerMap} />
              <Button disabled={pending !== null || !ready} aria-busy={pending === mood.label} onClick={() => void shuffle(songs, source)}>
                <ShuffleIcon size="sm" /> Shuffle
              </Button>
            </>
          )
        }
      />

      <SongListSection status={status} songs={songs} performers={performerMap} what="this mood's songs" />
    </div>
  );
}

export default MoodRoute;
