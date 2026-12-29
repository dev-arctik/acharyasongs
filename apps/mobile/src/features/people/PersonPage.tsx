// apps/mobile/src/features/people/PersonPage.tsx
// A singer's or an acarya's page: who they are, play and follow, then every song of theirs. The two differ only in what is passed in.

import { usePersonSongs, type PlayCollectionOptions } from "@acharyasongs/client";

import Chip from "../../components/Chip";
import ExpandableText from "../../components/ExpandableText";
import Notice from "../../components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../components/PageHeader";
import RowSkeletons from "../../components/RowSkeletons";
import SingerPortrait from "../../components/SingerPortrait";
import PlayCollectionButton from "../player/PlayCollectionButton";
import SectionedRows, { songRows } from "../song/SectionedRows";

interface Props {
  role: "singer" | "acarya";
  id: string;
  name: string;
  photoUrl?: string;
  /** "Singer", "Group" or "Acarya". */
  kind: string;
  facts: string;
  about?: string;
  performers: PlayCollectionOptions["performers"];
  following: boolean;
  /** Left out for a collective credit, which is not someone to follow. */
  onToggleFollow?: () => void;
}

function PersonPage({ role, id, name, photoUrl, kind, facts, about, performers, following, onToggleFollow }: Props) {
  const { status, songs, retry } = usePersonSongs(role, id);

  const header = (
    <PageHeader
      picture={<SingerPortrait id={id} name={name} photoUrl={photoUrl} size={HEADER_PICTURE_SIZE} />}
      kind={kind}
      title={name}
      serif={role === "acarya"}
      facts={facts}
      about={about && <ExpandableText>{about}</ExpandableText>}
      actions={
        <>
          <PlayCollectionButton songs={songs} source={{ kind: role, label: name }} performers={performers} preferPerformerId={role === "singer" ? id : undefined} />
          {onToggleFollow && <Chip label={following ? "Following" : "Follow"} selected={following} onPress={onToggleFollow} />}
        </>
      }
      note={role === "singer" && following ? "Their recordings now come first wherever a song offers a choice." : undefined}
    />
  );

  const footer =
    status === "loading" ? <RowSkeletons count={5} />
    : status === "error" ? <Notice tone="danger" message="Could not load these songs. Check your connection and try again." onRetry={retry} />
    : undefined;

  return <SectionedRows header={header} sections={[{ title: "Songs", data: songRows(songs) }]} footer={footer} />;
}

export default PersonPage;
