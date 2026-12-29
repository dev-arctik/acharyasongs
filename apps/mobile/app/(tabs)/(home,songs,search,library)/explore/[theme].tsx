// apps/mobile/app/(tabs)/(home,songs,search,library)/explore/[theme].tsx
// One mood: what it is, Play (the listener's favourites first) and Shuffle, then its songs.

import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import { loadIndex, useAsync, usePerformers } from "@acharyasongs/client";
import { countOf, moodFor, songsInMood } from "@acharyasongs/core";

import AppText from "../../../../src/components/AppText";
import CoverArt from "../../../../src/components/CoverArt";
import Notice from "../../../../src/components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../../../src/components/PageHeader";
import RowSkeletons from "../../../../src/components/RowSkeletons";
import PlayCollectionButton from "../../../../src/features/player/PlayCollectionButton";
import ShuffleButton from "../../../../src/features/player/ShuffleButton";
import SectionedRows, { songRows } from "../../../../src/features/song/SectionedRows";

function MoodScreen() {
  const { theme } = useLocalSearchParams<{ theme: string }>();
  const mood = moodFor(theme);
  const [attempt, setAttempt] = useState(0);
  const index = useAsync(loadIndex, [attempt]);
  const { performerMap } = usePerformers();
  const songs = useMemo(() => (index.status === "ready" && mood ? songsInMood(index.data, mood.theme) : []), [index, mood]);

  if (!mood) return <Notice message="That mood is not in the collection." />;

  const source = { kind: "mood", label: mood.label } as const;
  const header = (
    <PageHeader
      picture={<CoverArt slug={`mood-${mood.theme}`} theme={mood.theme} size={HEADER_PICTURE_SIZE} />}
      kind="Mood"
      title={mood.label}
      facts={songs.length > 0 ? countOf(songs.length, "song") : undefined}
      about={<AppText tone="translation-ink">{mood.blurb}</AppText>}
      actions={songs.length > 0 && (
        <>
          <PlayCollectionButton songs={songs} source={source} performers={performerMap} />
          <ShuffleButton songs={songs} source={source} />
        </>
      )}
    />
  );
  const footer =
    index.status === "loading" ? <RowSkeletons count={5} />
    : index.status === "error" ? <Notice tone="danger" message="Could not load these songs. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />
    : undefined;

  return <SectionedRows header={header} sections={[{ title: "Songs", data: songRows(songs) }]} footer={footer} />;
}

export default MoodScreen;
