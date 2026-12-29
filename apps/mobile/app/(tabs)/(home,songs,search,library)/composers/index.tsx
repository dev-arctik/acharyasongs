// apps/mobile/app/(tabs)/(home,songs,search,library)/composers/index.tsx
// Every acarya, most represented first.

import { useMemo, useState } from "react";

import { loadComposers, useAsync } from "@acharyasongs/client";
import { acaryaTile, sortComposers } from "@acharyasongs/core";

import TileGrid from "../../../../src/components/TileGrid";

function AcaryasScreen() {
  const [attempt, setAttempt] = useState(0);
  const composers = useAsync(loadComposers, [attempt], (v) => v.length === 0);
  const tiles = useMemo(() => (composers.status === "ready" ? sortComposers(composers.data).map((c) => acaryaTile(c, "songs")) : []), [composers]);
  return <TileGrid status={composers.status} tiles={tiles} intro="The teachers who wrote these songs, most represented first." what="the acaryas" onRetry={() => setAttempt((n) => n + 1)} />;
}

export default AcaryasScreen;
