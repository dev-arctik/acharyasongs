// apps/mobile/app/(tabs)/(library)/library.tsx
// Everything this listener has chosen: saved songs, and the singers and acaryas they follow.

import { StyleSheet, View } from "react-native";

import { useLibrary } from "@acharyasongs/client";
import { space } from "@acharyasongs/tokens";

import Notice from "../../../src/components/Notice";
import RowSkeletons from "../../../src/components/RowSkeletons";
import PlayCollectionButton from "../../../src/features/player/PlayCollectionButton";
import SectionedRows, { acaryaRows, singerRows, songRows } from "../../../src/features/song/SectionedRows";

function LibraryScreen() {
  const { status, saved, performers, composers, performerMap, retry } = useLibrary();
  if (status === "empty") return <Notice message="Nothing saved yet. Save a song to find it again, or follow a singer to hear their recordings first." />;

  const header = saved.length > 0 ? (
    <View style={styles.play}>
      <PlayCollectionButton label="Play saved" songs={saved} source={{ kind: "saved", label: "Saved songs" }} performers={performerMap} />
    </View>
  ) : undefined;
  const footer =
    status === "loading" ? <RowSkeletons count={6} />
    : status === "error" ? <Notice tone="danger" message="Could not load all of your library. Nothing you saved is lost. Check your connection and try again." onRetry={retry} />
    : undefined;

  return (
    <SectionedRows
      header={header}
      sections={[
        { title: "Saved songs", data: songRows(saved) },
        { title: "Singers you follow", data: singerRows(performers) },
        { title: "Acaryas you follow", data: acaryaRows(composers) },
      ]}
      footer={footer}
    />
  );
}

const styles = StyleSheet.create({ play: { flexDirection: "row", paddingHorizontal: space(4), paddingTop: space(2) } });

export default LibraryScreen;
