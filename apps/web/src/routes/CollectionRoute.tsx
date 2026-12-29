// apps/web/src/routes/CollectionRoute.tsx
// A ready-made list: the temple songs, the prayers by canto, the Gita, the ashtakams, the pranama mantras.

import { useMemo } from "react";
import { useParams } from "react-router";

import { useCollection, usePerformers } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import LoadError from "../features/shared/LoadError";
import PageHero from "../features/shared/PageHero";
import TrackRow from "../features/song/TrackRow";

function CollectionRoute() {
  const { collectionId = "" } = useParams();
  const { status, collection, sections } = useCollection(collectionId);
  const { performerMap } = usePerformers();
  const songs = useMemo(() => sections.flatMap((s) => s.songs), [sections]);

  if (status === "loading") return <div className="px-4 pt-8"><Skeleton variant="title" width="50%" /></div>;
  if (status === "error") return <div className="px-4 pt-8"><LoadError what="this list" /></div>;
  if (!collection) return <div className="px-4 pt-8"><Banner>That list is not in the collection.</Banner></div>;

  return (
    <div>
      <PageHero
        id={songs[0]?.slug ?? collection.id}
        theme={songs[0]?.theme}
        artKind="song"
        kind="Collection"
        title={collection.name}
        meta={collection.about}
        actions={<PlayCollectionButton songs={songs} source={{ kind: "collection", label: collection.name, id: collection.id }} performers={performerMap} order="as-is" />}
      />
      <div className="pb-8">
        {sections.map((section) => (
          <section key={section.title} className="mt-6">
            {section.title && <h2 className="px-4 text-h2 text-ink">{section.title}</h2>}
            <ul className="mt-2 flex list-none flex-col gap-0.5 px-2">
              {section.songs.map((song) => <TrackRow key={song.slug} song={song} performers={performerMap} />)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export default CollectionRoute;
