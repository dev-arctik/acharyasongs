// apps/web/src/routes/LibraryRoute.tsx
// Everything this listener has chosen: saved songs, singers and acaryas they follow.

import { acaryaTile, singerTile, songTile } from "@acharyasongs/core";
import { useLibrary } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Shelf from "../components/containment/Shelf";
import Tile from "../components/containment/Tile";
import Skeleton from "../components/communication/Skeleton";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import LoadError from "../features/shared/LoadError";

function LibraryRoute() {
  const { status, saved, performers, composers, performerMap } = useLibrary();

  return (
    <div className="pt-6">
      <div className="px-4">
        <h1 className="text-hero text-ink">Your library</h1>
        {saved.length > 0 && (
          <div className="mt-4">
            <PlayCollectionButton
              songs={saved}
              source={{ kind: "saved", label: "Saved songs" }}
              performers={performerMap}
              label="Play saved"
            />
          </div>
        )}
      </div>

      {status === "loading" && (
        <div className="mt-6 flex flex-col gap-3 px-4">
          <Skeleton variant="title" width="40%" />
          <Skeleton variant="block" />
        </div>
      )}

      {status === "error" && <LoadError what="your library" className="mx-4 mt-6" />}

      {status === "empty" && (
        <Banner className="mx-4 mt-6">
          Nothing saved yet. Follow a singer to hear their recordings first, or save a song to find it again.
        </Banner>
      )}

      {saved.length > 0 && (
        <Shelf title="Saved songs">
          {saved.map((s) => <Tile key={s.slug} {...songTile(s)} />)}
        </Shelf>
      )}

      {performers.length > 0 && (
        <Shelf title="Singers you follow">
          {performers.map((p) => <Tile key={p.id} {...singerTile(p)} />)}
        </Shelf>
      )}

      {composers.length > 0 && (
        <Shelf title="Acaryas you follow">
          {composers.map((c) => <Tile key={c.id} {...acaryaTile(c)} />)}
        </Shelf>
      )}
    </div>
  );
}

export default LibraryRoute;
