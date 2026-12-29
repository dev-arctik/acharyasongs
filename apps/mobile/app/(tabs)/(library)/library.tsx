// apps/mobile/app/(tabs)/(library)/library.tsx
// Everything this listener has made and chosen in one list: saved songs, their playlists, and the singers and acaryas they follow. The chips narrow it to one kind.

import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { useLibrary, useListener } from "@acharyasongs/client";
import { countOf } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../src/components/AppText";
import Button from "../../../src/components/Button";
import Chip from "../../../src/components/Chip";
import IconButton from "../../../src/components/IconButton";
import ListRow, { PICTURE_SIZE } from "../../../src/components/ListRow";
import Notice from "../../../src/components/Notice";
import RowSkeletons from "../../../src/components/RowSkeletons";
import Sheet from "../../../src/components/Sheet";
import PersonRow from "../../../src/features/people/PersonRow";
import PlaylistNameForm from "../../../src/features/playlist/PlaylistNameForm";
import PlaylistPicture, { SavedPicture } from "../../../src/features/playlist/PlaylistPicture";

const KINDS = ["Playlists", "Singers", "Acaryas"] as const;

function LibraryScreen() {
  const router = useRouter();
  const { state, newPlaylist } = useListener();
  const { status, playlists, performers, composers, retry } = useLibrary();
  const [only, setOnly] = useState<(typeof KINDS)[number] | null>(null);
  const [naming, setNaming] = useState(false);
  const shows = (kind: (typeof KINDS)[number]) => only === null || only === kind;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ headerRight: () => <IconButton icon="add" label="New playlist" onPress={() => setNaming(true)} /> }} />
      <View style={styles.kinds}>
        {KINDS.map((kind) => <Chip key={kind} label={kind} selected={only === kind} onPress={() => setOnly(only === kind ? null : kind)} />)}
      </View>

      {shows("Playlists") && (
        <>
          <ListRow picture={<SavedPicture size={PICTURE_SIZE} />} title="Saved songs" subtitle={countOf(state.likedSongSlugs.length, "song")} onPress={() => router.push("/saved")} />
          {playlists.map((p) => (
            <ListRow key={p.id} picture={<PlaylistPicture songSlugs={p.songSlugs} size={PICTURE_SIZE} />} title={p.name} subtitle={`Playlist · ${countOf(p.songSlugs.length, "song")}`} onPress={() => router.push({ pathname: "/playlists/[id]", params: { id: p.id } })} />
          ))}
          {playlists.length === 0 && (
            <View style={styles.first}>
              <AppText variant="h2">Make your first playlist</AppText>
              <AppText tone="muted">Put the songs you love together, in any order you like.</AppText>
              <View style={styles.start}><Button label="Create playlist" onPress={() => setNaming(true)} /></View>
            </View>
          )}
        </>
      )}
      {shows("Singers") && performers.map((p) => <PersonRow key={p.id} role="singer" person={p} />)}
      {shows("Acaryas") && composers.map((c) => <PersonRow key={c.id} role="acarya" person={c} />)}

      {status === "loading" && <RowSkeletons count={4} />}
      {status === "error" && <Notice tone="danger" message="Could not load all of your library. Nothing you saved is lost." onRetry={retry} />}
      {status !== "loading" && only === "Singers" && performers.length === 0 && <Notice message="Follow a singer to find them here and hear their recordings first." />}
      {status !== "loading" && only === "Acaryas" && composers.length === 0 && <Notice message="Follow an acarya to find their songs here." />}

      <Sheet open={naming} onClose={() => setNaming(false)}>
        <PlaylistNameForm
          title="Name your playlist"
          action="Create"
          onCancel={() => setNaming(false)}
          onDone={(name) => {
            setNaming(false);
            router.push({ pathname: "/playlists/[id]", params: { id: newPlaylist(name) } });
          }}
        />
      </Sheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: space(6) },
  kinds: { flexDirection: "row", flexWrap: "wrap", gap: space(2), paddingHorizontal: space(4), paddingBottom: space(3) },
  first: { margin: space(4), gap: space(2) },
  start: { flexDirection: "row", marginTop: space(2) },
});

export default LibraryScreen;
