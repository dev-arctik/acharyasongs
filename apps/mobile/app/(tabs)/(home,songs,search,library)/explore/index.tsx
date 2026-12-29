// apps/mobile/app/(tabs)/(home,songs,search,library)/explore/index.tsx
// Every mood with something to play, biggest first.

import { useMemo, useState } from "react";

import { loadIndex, useAsync } from "@acharyasongs/client";
import { moodTile, moodsWithCounts } from "@acharyasongs/core";

import TileGrid from "../../../../src/components/TileGrid";

function ExploreScreen() {
  const [attempt, setAttempt] = useState(0);
  const index = useAsync(loadIndex, [attempt], (v) => v.length === 0);
  const tiles = useMemo(() => (index.status === "ready" ? moodsWithCounts(index.data).map(moodTile) : []), [index]);
  return <TileGrid status={index.status} tiles={tiles} intro="Songs grouped by what they are about, read from their own verses." what="the moods" onRetry={() => setAttempt((n) => n + 1)} />;
}

export default ExploreScreen;
