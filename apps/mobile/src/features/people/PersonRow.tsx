// apps/mobile/src/features/people/PersonRow.tsx
// A singer or an acarya in a list. Opens their page.

import { useRouter } from "expo-router";
import { memo } from "react";

import { countOf, type Composer, type Performer } from "@acharyasongs/core";

import ListRow, { PICTURE_SIZE } from "../../components/ListRow";
import SingerPortrait from "../../components/SingerPortrait";

type Props = { role: "singer"; person: Performer } | { role: "acarya"; person: Composer };

function PersonRow(props: Props) {
  const router = useRouter();
  const { id, name, photoUrl } = props.person;
  return (
    <ListRow
      picture={<SingerPortrait id={id} name={name} photoUrl={photoUrl} size={PICTURE_SIZE} />}
      title={name}
      subtitle={props.role === "singer" ? countOf(props.person.recordingCount, "recording") : (props.person.lived ?? countOf(props.person.songCount, "song"))}
      onPress={() => router.push({ pathname: props.role === "singer" ? "/performers/[id]" : "/composers/[id]", params: { id } })}
    />
  );
}

export default memo(PersonRow);
