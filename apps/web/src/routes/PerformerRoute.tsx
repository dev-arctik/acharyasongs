// apps/web/src/routes/PerformerRoute.tsx
// One singer: follow them, play their recordings, see everything they sing.

import { countOf, type Performer } from "@acharyasongs/core";
import { useListener, usePerformers, usePersonSongs } from "@acharyasongs/client";

import Banner from "../components/communication/Banner";
import Skeleton from "../components/communication/Skeleton";
import Chip from "../components/selection/Chip";
import PlayCollectionButton from "../features/player/PlayCollectionButton";
import ExpandableText from "../components/communication/ExpandableText";
import PageHero from "../features/shared/PageHero";
import LoadError from "../features/shared/LoadError";
import SongListSection from "../features/song/SongListSection";
import { useParams } from "react-router";

function PerformerRoute() {
  const { performerId = "" } = useParams();
  const { performers, performerMap } = usePerformers();
  const { status: listStatus, songs } = usePersonSongs("singer", performerId);
  const { isFollowingPerformer, toggleFollowPerformer } = useListener();

  const performer: Performer | undefined =
    performers.status === "ready" ? performers.data.find((p) => p.id === performerId) : undefined;

  // The hero needs only the performers list; the songs section has its own states, so a slow or failed reverse index never blanks the page or claims the person does not exist.
  const loading = performers.status === "loading";
  const following = isFollowingPerformer(performerId);

  if (loading) return <div className="px-4 pt-8"><Skeleton variant="title" width="50%" /></div>;
  if (performers.status === "error") return <div className="px-4 pt-8"><LoadError what="this singer" /></div>;
  if (!performer) return <div className="px-4 pt-8"><Banner>That singer is not in the collection.</Banner></div>;

  return (
    <div>
      <PageHero
        id={performer.id}
        kind={performer.isGroup ? "Group" : "Singer"}
        title={performer.name}
        shape="circle"
        artKind="person"
        photoUrl={performer.photoUrl}
        meta={[
          performer.isGroup ? "A collective credit, not an individual" : performer.lived,
          countOf(performer.recordingCount, "recording"),
          countOf(performer.songCount, "song"),
        ]
          .filter(Boolean)
          .join(" · ")}
        description={performer.note && <ExpandableText>{performer.note}</ExpandableText>}
        actions={
          <>
            <PlayCollectionButton
              songs={songs}
              source={{ kind: "singer", label: performer.name }}
              performers={performerMap}
              preferPerformerId={performer.id}
            />
            {!performer.isGroup && (
              <Chip selected={following} onClick={() => toggleFollowPerformer(performer.id)}>
                {following ? "Following" : "Follow"}
              </Chip>
            )}
          </>
        }
      />

      {following && (
        <p className="px-4 text-caption text-accent">
          Their recordings now come first wherever a song offers a choice.
        </p>
      )}

      <SongListSection status={listStatus} songs={songs} performers={performerMap} what="this singer's songs" />
    </div>
  );
}

export default PerformerRoute;
