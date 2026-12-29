// apps/web/src/routes/ExploreRoute.tsx
// Every mood in one grid — the "browse all" behind the home page's Explore shelf.
// A mood is the theme read from each song's own text (core themes.ts), named the way a devotee would name it (core explore.ts).

import { moodsWithCounts, moodTile } from "@acharyasongs/core";
import { loadIndex, useAsync } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Grid from "../components/containment/Grid";
import Tile from "../components/containment/Tile";
import LoadError from "../features/shared/LoadError";

function ExploreRoute() {
  const index = useAsync(loadIndex, [], (v) => v.length === 0);

  return (
    <div className="pt-8">
      <div className="px-4">
        <h1 className="text-hero text-ink">Explore</h1>
        <p className="mt-1 text-body text-muted">Songs grouped by what they are about, read from their own verses.</p>
      </div>

      <div className="mt-6">
        {index.status === "loading" && (
          <Grid>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-lg bg-surface p-3">
                <Skeleton variant="block" />
                <Skeleton width="70%" />
              </div>
            ))}
          </Grid>
        )}
        {index.status === "error" && <LoadError what="the moods" className="mx-4" />}
        {index.status === "empty" && <Banner className="mx-4">No songs are available yet.</Banner>}
        {index.status === "ready" && (
          <Grid>
            {moodsWithCounts(index.data).map((m) => <Tile key={m.mood.theme} {...moodTile(m)} />)}
          </Grid>
        )}
      </div>
    </div>
  );
}

export default ExploreRoute;
