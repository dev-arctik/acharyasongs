// apps/web/src/routes/ComposerRoute.tsx
// One acarya and the songs they wrote. Distinct from a singer: Bhaktivinoda Thakura composed
// 77 songs and died in 1914; the devotees who sing them are an entirely separate list.

import { useParams } from "react-router";

import { countOf } from "@acharyasongs/core";
import { loadComposers, useAsync, useListener, usePerformers, usePersonSongs } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Chip from "../components/selection/Chip";
import PageHero from "../features/shared/PageHero";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import ExpandableText from "../components/communication/ExpandableText";
import LoadError from "../features/shared/LoadError";
import SongListSection from "../features/song/SongListSection";

function ComposerRoute() {
  const { composerId = "" } = useParams();
  const composers = useAsync(loadComposers, []);
  const { performerMap } = usePerformers();
  const { status: listStatus, songs } = usePersonSongs("acarya", composerId);
  const { isFollowingComposer, toggleFollowComposer } = useListener();

  const composer = composers.status === "ready" ? composers.data.find((c) => c.id === composerId) : undefined;

  // The hero needs only the composers list; the songs section has its own states, so a slow or failed reverse index never blanks the page or claims the person does not exist.
  const loading = composers.status === "loading";
  const following = isFollowingComposer(composerId);

  if (loading) return <div className="px-4 pt-8"><Skeleton variant="title" width="50%" /></div>;
  if (composers.status === "error") return <div className="px-4 pt-8"><LoadError what="this acarya" /></div>;
  if (!composer) return <div className="px-4 pt-8"><Banner>That acarya is not in the collection.</Banner></div>;

  const withAudio = songs.filter((s) => s.hasAudio).length;

  return (
    <div>
      <PageHero
        id={composer.id}
        kind="Acarya"
        title={composer.name}
        shape="circle"
        artKind="person"
        photoUrl={composer.photoUrl}
        serifTitle
        meta={
          <>
            {composer.lived && <span className="text-ink">{composer.lived}</span>}
            {composer.lived && " · "}
            {countOf(composer.songCount, "song")}
            {/* Only worth saying when it differs — "77 songs · 77 with recordings" says nothing twice. */}
            {withAudio > 0 && withAudio < songs.length && ` · ${withAudio} with recordings`}
          </>
        }
        description={composer.bio && <ExpandableText>{composer.bio}</ExpandableText>}
        actions={
          <>
            <PlayCollectionButton
              songs={songs}
              source={{ kind: "acarya", label: composer.name }}
              performers={performerMap}
            />
            <Chip selected={following} onClick={() => toggleFollowComposer(composer.id)}>
              {following ? "Following" : "Follow"}
            </Chip>
          </>
        }
      />

      <SongListSection status={listStatus} songs={songs} performers={performerMap} what="this acarya's songs" />
    </div>
  );
}

export default ComposerRoute;
