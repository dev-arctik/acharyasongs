// apps/web/src/routes/HomeRoute.tsx
// The home dashboard: quick shuffles up top, then shelves that reflect taste, then ways to explore.
// Thin by design: what appears, in what order and under what name is decided in packages/core (home.ts), which the phone app shares.

import { useState } from "react";

import { useHome } from "@acharyasongs/client";

import Button from "../components/actions/Button";
import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Shelf from "../components/containment/Shelf";
import Tile from "../components/containment/Tile";
import { ShuffleIcon } from "../components/icons";
import { useQuickShuffle } from "../features/player/useQuickShuffle";
import LoadError from "../features/shared/LoadError";

function HomeRoute() {
  const { shuffle, pending, ready, bySinger } = useQuickShuffle();
  const [now] = useState(() => new Date());
  const { greeting, shuffles, shelves, status } = useHome(bySinger, now);
  const [main, ...others] = shuffles;
  const busy = pending !== null || !ready;

  return (
    <div className="pt-6">
      <header className="px-4">
        <h1 className="text-hero text-ink">{greeting}</h1>
        <p className="mt-1 text-body text-muted">
          Songs of the Gaudiya Vaishnava acaryas — lyrics, translations and the voices that sing them.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {main && (
            <button
              type="button"
              onClick={() => void shuffle(main.songs, main.source)}
              disabled={main.songs.length === 0 || busy}
              aria-busy={pending === main.source.label || !ready}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-accent px-6 text-h3 text-on-accent transition-transform hover:scale-[1.02] disabled:opacity-50"
            >
              <ShuffleIcon size="md" /> {pending === main.source.label ? "Starting…" : main.text}
            </button>
          )}
          {others.map(({ text, songs, source }) => (
            <Button key={text} size="sm" disabled={busy} aria-busy={pending === source.label} onClick={() => void shuffle(songs, source)}>
              <ShuffleIcon size="sm" /> {text}
            </Button>
          ))}
        </div>
      </header>

      {status === "loading" && (
        <div className="mt-8 flex gap-3 overflow-hidden px-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex w-40 shrink-0 flex-col gap-3">
              <Skeleton variant="block" />
              <Skeleton width="80%" />
            </div>
          ))}
        </div>
      )}

      {/* Reader-facing copy: a reader cannot run pnpm extract. The developer hint lives in apps/web/README.md. */}
      {status === "empty" && <Banner className="mx-4 mt-8">No songs are available yet.</Banner>}
      {status === "error" && <LoadError what="the collection" className="mx-4 mt-8" />}

      {status === "ready" &&
        shelves.map((shelf) => (
          <Shelf key={shelf.title} title={shelf.title} seeAllTo={shelf.more}>
            {shelf.tiles.map((tile) => <Tile key={tile.id} {...tile} />)}
          </Shelf>
        ))}
    </div>
  );
}

export default HomeRoute;
