// apps/mobile/src/features/people/PersonPage.tsx
// A singer's or an acarya's page: who they are, play and follow, then every song of theirs. The two differ only in what is passed in.

import { usePersonSongs, usePlayCollection, type PlayCollectionOptions } from "@acharyasongs/client";

import Chip from "../../components/Chip";
import ExpandableText from "../../components/ExpandableText";
import Notice from "../../components/Notice";
import PageHeader, { HEADER_PICTURE_SIZE } from "../../components/PageHeader";
import RowSkeletons from "../../components/RowSkeletons";
import SingerPortrait from "../../components/SingerPortrait";
import { usePageColor } from "../../theme/useTheme";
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

  const play = usePlayCollection({ songs, source: { kind: role, label: name }, performers, preferPerformerId: role === "singer" ? id : undefined, order: "as-is" });
  // Portraits carry no colour of their own, so the page takes one from the first song.
  const color = usePageColor(songs[0]?.slug ?? null, songs[0]?.theme);

  const header = (
    <PageHeader
      picture={<SingerPortrait id={id} name={name} photoUrl={photoUrl} size={HEADER_PICTURE_SIZE} />}
      title={name}
      serif={role === "acarya"}
      facts={`${kind} · ${facts}`}
      color={color}
      about={about && <ExpandableText>{about}</ExpandableText>}
      actions={onToggleFollow && <Chip label={following ? "Following" : "Follow"} selected={following} onPress={onToggleFollow} />}
      play={<PlayCollectionButton play={play} name={name} />}
    />
  );

  const footer =
    status === "loading" ? <RowSkeletons count={5} />
    : status === "error" ? <Notice tone="danger" message="Could not load these songs. Check your connection and try again." onRetry={retry} />
    : undefined;

  return <SectionedRows header={header} sections={[{ title: "Songs", data: songRows(songs, { onPlay: (slug) => void play.start(slug) }) }]} footer={footer} />;
}

export default PersonPage;
