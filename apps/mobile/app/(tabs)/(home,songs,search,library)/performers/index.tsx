// apps/mobile/app/(tabs)/(home,songs,search,library)/performers/index.tsx
// Every singer, most recorded first, with collective credits last.

import { useMemo, useState } from "react";

import { usePerformers } from "@acharyasongs/client";
import { singerTile, sortPerformers } from "@acharyasongs/core";

import TileGrid from "../../../../src/components/TileGrid";

function SingersScreen() {
  const [attempt, setAttempt] = useState(0);
  const { performers } = usePerformers(attempt);
  const tiles = useMemo(() => (performers.status === "ready" ? sortPerformers(performers.data).map(singerTile) : []), [performers]);
  return <TileGrid status={performers.status} tiles={tiles} intro="Follow a singer and their recordings come first wherever a song offers a choice." what="the singers" onRetry={() => setAttempt((n) => n + 1)} />;
}

export default SingersScreen;
