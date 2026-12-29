// apps/mobile/app/(tabs)/(home,songs,search,library)/playlists/[id]/index.tsx
// One of the listener's own playlists: play it, add songs, rename it or delete it.

import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import { useListener, useSongMap } from "@acharyasongs/client";
import { pickRows } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../../../../src/components/AppText";
import Button from "../../../../../src/components/Button";
import IconButton from "../../../../../src/components/IconButton";
import Notice from "../../../../../src/components/Notice";
import { HEADER_PICTURE_SIZE } from "../../../../../src/components/PageHeader";
import RowSkeletons from "../../../../../src/components/RowSkeletons";
import Sheet from "../../../../../src/components/Sheet";
import PlaylistNameForm from "../../../../../src/features/playlist/PlaylistNameForm";
import PlaylistPicture from "../../../../../src/features/playlist/PlaylistPicture";
import SongCollection from "../../../../../src/features/playlist/SongCollection";

function PlaylistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, renamePlaylist, deletePlaylist } = useListener();
  const [attempt, setAttempt] = useState(0);
  const { index, songMap } = useSongMap(attempt);
  const [naming, setNaming] = useState(false);

  const playlist = state.playlists.find((p) => p.id === id);
  if (!playlist) return <Notice message="That playlist is not here any more." />;

  const songs = pickRows(playlist.songSlugs, songMap);
  const addSongs = () => router.push({ pathname: "/playlists/[id]/add", params: { id } });
  const remove = () =>
    Alert.alert(`Delete “${playlist.name}”?`, "The songs themselves are not affected.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          router.back();
          deletePlaylist(id);
        },
      },
    ], { cancelable: true });

  const footer =
    index.status === "loading" ? <RowSkeletons count={5} />
    : index.status === "error" ? <Notice tone="danger" message="Could not load these songs. Your playlist is safe." onRetry={() => setAttempt((n) => n + 1)} />
    : songs.length === 0 ? (
      <View style={styles.empty}>
        <AppText variant="h2">Let’s find songs for this playlist</AppText>
        <Button label="Add songs" onPress={addSongs} />
      </View>
    )
    : undefined;

  return (
    <>
      <SongCollection
        title={playlist.name}
        picture={<PlaylistPicture songSlugs={playlist.songSlugs} size={HEADER_PICTURE_SIZE} />}
        songs={songs}
        source={{ kind: "playlist", label: playlist.name, id }}
        playlistId={id}
        actions={
          <>
            <IconButton icon="add" label="Add songs" onPress={addSongs} />
            <IconButton icon="edit" size={22} label="Rename this playlist" onPress={() => setNaming(true)} />
            <IconButton icon="delete" size={22} label="Delete this playlist" onPress={remove} />
          </>
        }
        footer={footer}
      />
      <Sheet open={naming} onClose={() => setNaming(false)}>
        <PlaylistNameForm
          title="Rename playlist"
          action="Save"
          initial={playlist.name}
          onCancel={() => setNaming(false)}
          onDone={(name) => {
            renamePlaylist(id, name);
            setNaming(false);
          }}
        />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({ empty: { alignItems: "center", gap: space(5), padding: space(8) } });

export default PlaylistScreen;
