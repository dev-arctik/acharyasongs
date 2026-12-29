// apps/mobile/app/(tabs)/(home,songs,search,library)/performers/[id].tsx
// One singer: follow them, play their recordings, see everything they sing.

import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useListener, usePerformers } from "@acharyasongs/client";
import { countOf } from "@acharyasongs/core";

import Notice from "../../../../src/components/Notice";
import PageLoading from "../../../../src/components/PageLoading";
import PersonPage from "../../../../src/features/people/PersonPage";

function SingerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const { performers, performerMap } = usePerformers(attempt);
  const { isFollowingPerformer, toggleFollowPerformer } = useListener();

  if (performers.status === "loading") return <PageLoading />;
  if (performers.status === "error") return <Notice tone="danger" message="Could not load this singer. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />;
  const singer = performerMap.get(id);
  if (!singer) return <Notice message="That singer is not in the collection." />;

  return (
    <PersonPage
      role="singer"
      id={singer.id}
      name={singer.name}
      photoUrl={singer.photoUrl}
      kind={singer.isGroup ? "Group" : "Singer"}
      facts={[singer.isGroup ? "A collective credit, not an individual" : singer.lived, countOf(singer.recordingCount, "recording"), countOf(singer.songCount, "song")].filter(Boolean).join(" · ")}
      about={singer.note}
      performers={performerMap}
      following={isFollowingPerformer(singer.id)}
      onToggleFollow={singer.isGroup ? undefined : () => toggleFollowPerformer(singer.id)}
    />
  );
}

export default SingerScreen;
