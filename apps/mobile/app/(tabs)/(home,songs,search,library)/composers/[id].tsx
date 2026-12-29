// apps/mobile/app/(tabs)/(home,songs,search,library)/composers/[id].tsx
// One acarya and the songs they wrote. Not the same as a singer: those who sing the songs are a separate list.

import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { loadComposers, useAsync, useListener, usePerformers } from "@acharyasongs/client";
import { countOf } from "@acharyasongs/core";

import Notice from "../../../../src/components/Notice";
import PageLoading from "../../../../src/components/PageLoading";
import PersonPage from "../../../../src/features/people/PersonPage";

function AcaryaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const composers = useAsync(loadComposers, [attempt]);
  const { performerMap } = usePerformers();
  const { isFollowingComposer, toggleFollowComposer } = useListener();

  if (composers.status === "loading") return <PageLoading />;
  if (composers.status === "error") return <Notice tone="danger" message="Could not load this acarya. Check your connection and try again." onRetry={() => setAttempt((n) => n + 1)} />;
  const acarya = composers.status === "ready" ? composers.data.find((c) => c.id === id) : undefined;
  if (!acarya) return <Notice message="That acarya is not in the collection." />;

  return (
    <PersonPage
      role="acarya"
      id={acarya.id}
      name={acarya.name}
      photoUrl={acarya.photoUrl}
      kind="Acarya"
      facts={[acarya.lived, countOf(acarya.songCount, "song")].filter(Boolean).join(" · ")}
      about={acarya.bio}
      performers={performerMap}
      following={isFollowingComposer(acarya.id)}
      onToggleFollow={() => toggleFollowComposer(acarya.id)}
    />
  );
}

export default AcaryaScreen;
