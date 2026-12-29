// apps/web/src/routes/ComposersRoute.tsx
// Every acarya who wrote a song here, as a grid. The counterpart to Singers: this list is who
// composed the songs, that list is who sings them, and the two barely overlap.

import { acaryaTile, sortComposers } from "@acharyasongs/core";
import { loadComposers, useAsync } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";

function ComposersRoute() {
  const composers = useAsync(loadComposers, [], (v) => v.length === 0);

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Acaryas</h1>
        <p className="mt-1 text-body text-muted">
          The teachers who wrote these songs, most represented first.
        </p>
      </div>

      {composers.status === "loading" && (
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

      {composers.status === "error" && (
        <Banner tone="danger" className="mx-4 mt-6">Could not load the acaryas.</Banner>
      )}

      {composers.status === "ready" && (
        <div className="mt-6">
          <Grid>
            {sortComposers(composers.data).map((c) => (
              <Tile key={c.id} {...acaryaTile(c, "songs")} />
            ))}
          </Grid>
        </div>
      )}
    </div>
  );
}

export default ComposersRoute;
