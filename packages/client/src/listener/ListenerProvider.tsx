// packages/client/src/listener/ListenerProvider.tsx
// Everything the app knows about this listener: who they follow, what they have saved and played.
// Persisted on the device through the store each app supplies, and guarded there (storage.ts), because the app must render correctly when it comes back empty.
//
// The derived ListenerPrefs is what packages/core uses to order recordings, so taste lives in
// exactly one place and both apps compute the same ordering from it.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  emptyListenerState, emptyPrefs, likingByPerformer, pruneTaste, recordListen, sanitizeListenerState, savedPerformerCounts,
  similarityBoosts, tasteScores,
  type ListenOutcome, type ListenerPrefs, type ListenerState,
} from "@acharyasongs/core";

import { loadSongsByPerformer } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { readStored, writeStored, type KeyValueStore } from "../storage";

const KEY = "acharyasongs.listener";

interface ListenerApi {
  state: ListenerState;
  prefs: ListenerPrefs;
  isFollowingPerformer: (id: string) => boolean;
  toggleFollowPerformer: (id: string) => void;
  isFollowingComposer: (id: string) => boolean;
  toggleFollowComposer: (id: string) => void;
  isLiked: (slug: string) => boolean;
  toggleLike: (slug: string, performerIds: readonly string[]) => void;
  /** Playback actually started: feeds "recently played". Says nothing about taste — that waits for noteListen. */
  notePlayed: (performerId: string, songSlug?: string) => void;
  /** A play has ended and been classified (core classifyListen): the only thing that teaches the app what the listener likes. */
  noteListen: (performerId: string, songSlug: string, outcome: ListenOutcome) => void;
}

const ListenerContext = createContext<ListenerApi | null>(null);

export function useListener(): ListenerApi {
  const api = useContext(ListenerContext);
  if (!api) throw new Error("useListener must be used inside <ListenerProvider>");
  return api;
}

const toggle = (list: string[], id: string): string[] =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

interface Props {
  store: KeyValueStore;
  children: ReactNode;
}

export function ListenerProvider({ store, children }: Props) {
  // Valid JSON with a wrong-typed field used to crash every route, so core's sanitizer checks each field.
  const [state, setState] = useState<ListenerState>(() => readStored(store, KEY, sanitizeListenerState, emptyListenerState));

  useEffect(() => {
    // Faded-out signals are dropped on the way to storage, so the stored taste does not grow for ever.
    writeStored(store, KEY, { ...state, taste: pruneTaste(state.taste, Date.now()) });
  }, [state, store]);

  const toggleFollowPerformer = useCallback((id: string) => {
    setState((s) => ({ ...s, followedPerformerIds: toggle(s.followedPerformerIds, id) }));
  }, []);

  const toggleFollowComposer = useCallback((id: string) => {
    setState((s) => ({ ...s, followedComposerIds: toggle(s.followedComposerIds, id) }));
  }, []);

  /** performerIds are the song's singers, kept with the save; unsaving drops them whatever the caller passes. */
  const toggleLike = useCallback((slug: string, performerIds: readonly string[]) => {
    setState((s) => {
      const liking = !s.likedSongSlugs.includes(slug);
      const { [slug]: _dropped, ...rest } = s.likedSongPerformers;
      const likedSongPerformers = liking ? { ...rest, [slug]: [...new Set(performerIds)] } : rest;
      return { ...s, likedSongSlugs: toggle(s.likedSongSlugs, slug), likedSongPerformers };
    });
  }, []);

  const notePlayed = useCallback((performerId: string, songSlug?: string) => {
    setState((s) => ({
      ...s,
      recentPerformerIds: [performerId, ...s.recentPerformerIds.filter((x) => x !== performerId)].slice(0, 20),
      recentSongSlugs: songSlug
        ? [songSlug, ...s.recentSongSlugs.filter((x) => x !== songSlug)].slice(0, 20)
        : s.recentSongSlugs,
    }));
  }, []);

  const noteListen = useCallback((performerId: string, songSlug: string, outcome: ListenOutcome) => {
    if (outcome === "neutral") return;
    setState((s) => ({ ...s, taste: recordListen(s.taste, { performerId, songSlug, outcome, now: Date.now() }) }));
  }, []);

  // Similarity needs who-sings-what. Until it loads (or if it fails) prefs simply carry no similarity, and ordering still works on everything else.
  const byPerformer = useAsync(loadSongsByPerformer, []);

  const prefs = useMemo<ListenerPrefs>(() => {
    const scores = tasteScores(state.taste, Date.now());
    const playlistPerformerCounts = savedPerformerCounts(state.likedSongSlugs, state.likedSongPerformers);
    const liked = likingByPerformer({ listenScores: scores.performers, savedCounts: playlistPerformerCounts, followedIds: state.followedPerformerIds });

    return {
      ...emptyPrefs(),
      followedPerformerIds: state.followedPerformerIds,
      followedComposerIds: state.followedComposerIds,
      playlistPerformerCounts,
      listenScores: scores.performers,
      songVoiceScores: scores.songVoices,
      similarity: byPerformer.status === "ready" ? similarityBoosts(liked, byPerformer.data) : {},
      recentPerformerIds: state.recentPerformerIds,
    };
  }, [state, byPerformer]);

  const api = useMemo<ListenerApi>(
    () => ({
      state,
      prefs,
      isFollowingPerformer: (id) => state.followedPerformerIds.includes(id),
      toggleFollowPerformer,
      isFollowingComposer: (id) => state.followedComposerIds.includes(id),
      toggleFollowComposer,
      isLiked: (slug) => state.likedSongSlugs.includes(slug),
      toggleLike,
      notePlayed,
      noteListen,
    }),
    [state, prefs, toggleFollowPerformer, toggleFollowComposer, toggleLike, notePlayed, noteListen],
  );

  return <ListenerContext.Provider value={api}>{children}</ListenerContext.Provider>;
}
