// apps/mobile/src/features/menu/SongMenu.tsx
// What the three dots beside any song open: save it, put it in a playlist, queue it, or go to its page. One menu for the whole app, mounted once above the screens.

import { useRouter, type Href } from "expo-router";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { StyleSheet, ToastAndroid, View } from "react-native";

import { buildQueueItems, useListener, usePerformers, usePlayer, useSavedSong, useSongMap } from "@acharyasongs/client";
import { recentPlaylists, songCredit, stripLeadingNumber, type SongSummary } from "@acharyasongs/core";
import { space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import CoverArt from "../../components/CoverArt";
import Sheet, { SheetRow } from "../../components/Sheet";
import PlaylistNameForm from "../playlist/PlaylistNameForm";

export interface SongMenuTarget {
  slug: string;
  /** Opened from this playlist, so it can also be taken out of it. */
  playlistId?: string;
  /** Adds "Go to the singer". */
  singerId?: string;
  /** How to leave for another page, where the screen beneath has to close first. */
  leave?: (page: Href) => void;
}

const SongMenuContext = createContext<(target: SongMenuTarget) => void>(() => undefined);
export const useSongMenu = () => useContext(SongMenuContext);

const say = (message: string) => ToastAndroid.show(message, ToastAndroid.SHORT);

interface MenuProps {
  target: SongMenuTarget;
  song: SongSummary;
  onClose: () => void;
}

function Menu({ target, song, onClose }: MenuProps) {
  const router = useRouter();
  const [step, setStep] = useState<"menu" | "playlists" | "new">("menu");
  const { state, prefs, newPlaylist, addToPlaylist, removeFromPlaylist } = useListener();
  const { saved, toggle } = useSavedSong(song.slug);
  const { performerMap } = usePerformers();
  const { queueNext, queueLast } = usePlayer();
  const title = stripLeadingNumber(song.title);

  const act = (run: () => void, message?: string) => () => {
    run();
    if (message) say(message);
    onClose();
  };
  const open = (page: Href) => act(() => (target.leave ?? router.push)(page));
  const queue = (add: typeof queueNext, message: string) => () => {
    onClose();
    void buildQueueItems([song], prefs, performerMap).then(([item]) => {
      if (item) add(item);
      say(item ? message : "Could not load that song");
    });
  };

  if (step === "new") {
    return <PlaylistNameForm title="Name your playlist" action="Create" onCancel={() => setStep("playlists")} onDone={(name) => act(() => newPlaylist(name, [song.slug]), "Playlist created")()} />;
  }

  if (step === "playlists") {
    return (
      <>
        <View style={styles.heading}><AppText variant="h1" accessibilityRole="header">Add to playlist</AppText></View>
        <SheetRow icon="add" label="New playlist" onPress={() => setStep("new")} />
        {recentPlaylists(state.playlists).map((p) => {
          const holds = p.songSlugs.includes(song.slug);
          return <SheetRow key={p.id} icon={holds ? "saved" : "save"} label={p.name} on={holds} onPress={act(() => (holds ? removeFromPlaylist : addToPlaylist)(p.id, song.slug), holds ? `Removed from ${p.name}` : `Added to ${p.name}`)} />;
        })}
      </>
    );
  }

  return (
    <>
      <View style={styles.song}>
        <CoverArt slug={song.slug} theme={song.theme} size={space(12)} />
        <View style={styles.names}>
          <AppText variant="h3" numberOfLines={2}>{title}</AppText>
          {songCredit(song) && <AppText variant="caption" tone="muted" numberOfLines={1}>{songCredit(song)}</AppText>}
        </View>
      </View>
      <SheetRow icon={saved ? "saved" : "save"} on={saved} label={saved ? "Remove from saved songs" : "Save this song"} onPress={act(toggle, saved ? "Removed from saved songs" : "Added to saved songs")} />
      <SheetRow icon="add-to-playlist" label="Add to playlist" onPress={() => setStep(state.playlists.length > 0 ? "playlists" : "new")} />
      {target.playlistId && <SheetRow icon="delete" label="Remove from this playlist" onPress={act(() => removeFromPlaylist(target.playlistId!, song.slug))} />}
      {song.hasAudio && <SheetRow icon="next" label="Play next" onPress={queue(queueNext, "Playing next")} />}
      {song.hasAudio && <SheetRow icon="queue" label="Add to queue" onPress={queue(queueLast, "Added to the queue")} />}
      {target.singerId && <SheetRow icon="person" label="Go to the singer" onPress={open({ pathname: "/performers/[id]", params: { id: target.singerId } })} />}
      <SheetRow icon="lyrics" label={song.recordingCount > 1 ? `Lyrics and all ${song.recordingCount} recordings` : "Song page and lyrics"} onPress={open({ pathname: "/songs/[slug]", params: { slug: song.slug } })} />
    </>
  );
}

export function SongMenuProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<SongMenuTarget | null>(null);
  const { songMap } = useSongMap();
  const close = useCallback(() => setTarget(null), []);
  const song = target && songMap.get(target.slug);
  return (
    <SongMenuContext.Provider value={setTarget}>
      {children}
      <Sheet open={Boolean(song)} onClose={close}>{target && song && <Menu key={target.slug} target={target} song={song} onClose={close} />}</Sheet>
    </SongMenuContext.Provider>
  );
}

const styles = StyleSheet.create({
  heading: { paddingHorizontal: space(5), paddingVertical: space(2) },
  song: { flexDirection: "row", alignItems: "center", gap: space(3), paddingHorizontal: space(5), paddingBottom: space(3) },
  names: { flex: 1, gap: 2 },
});
