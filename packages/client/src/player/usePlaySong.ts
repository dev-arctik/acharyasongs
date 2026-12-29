// packages/client/src/player/usePlaySong.ts
// Plays one song picked on its own, from a search or its own page, and carries on with music this listener is likely to enjoy, so the room does not fall silent after five minutes.

import { useMemo } from "react";

import type { QueueSource, Recording } from "@acharyasongs/core";

import { usePerformers } from "../browse/usePerformers";
import { useSongMap } from "../browse/useSongMap";
import { usePlayCollection } from "./usePlayCollection";

const MIX: QueueSource = { kind: "mix", label: "Your mix" };

/** `voice` is the recording to hear; without it the listener's favourite is chosen. */
export function usePlaySong(): (slug: string, voice?: Recording) => void {
  const { songMap } = useSongMap();
  const { performerMap } = usePerformers();
  const songs = useMemo(() => [...songMap.values()], [songMap]);
  const { start } = usePlayCollection({ songs, source: MIX, performers: performerMap, order: "mix" });
  return (slug, voice) => void start(slug, voice);
}
