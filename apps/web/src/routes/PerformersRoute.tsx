// apps/web/src/routes/PerformersRoute.tsx
// Every devotee who sings on a recording, as a grid. Collective credits sort below
// individuals — they are real, but they are not someone you follow.

import { singerTile, sortPerformers } from "@acharyasongs/core";
import { loadPerformers, useAsync } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";

function PerformersRoute() {
  const performers = useAsync(loadPerformers, [], (v) => v.length === 0);

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Singers</h1>
        <p className="mt-1 text-body text-muted">
          Follow a singer and their recordings come first wherever a song offers a choice.
        </p>
      </div>

      {performers.status === "loading" && (
        <div className="mt-6">
          <Grid>
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-lg bg-surface p-3">
                <Skeleton variant="block" />
                <Skeleton width="70%" />
              </div>
            ))}
          </Grid>
        </div>
      )}

      {performers.status === "error" && (
        <Banner tone="danger" className="mx-4 mt-6">Could not load the singers.</Banner>
      )}

      {performers.status === "ready" && (
        <div className="mt-6">
          <Grid>
            {sortPerformers(performers.data).map((p) => (
              <Tile key={p.id} {...singerTile(p)} />
            ))}
          </Grid>
        </div>
      )}
    </div>
  );
}

export default PerformersRoute;
