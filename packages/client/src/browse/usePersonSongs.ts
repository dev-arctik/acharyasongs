// packages/client/src/browse/usePersonSongs.ts
// Everything one singer sings, or one acarya wrote. It has its own status because it loads apart from the person: a slow or failed list must not blank their page.

import { useMemo, useState } from "react";

import { pickRows, type SongSummary } from "@acharyasongs/core";

import { loadSongsByComposer, loadSongsByPerformer } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { useSongMap } from "./useSongMap";

export interface PersonSongs {
  status: "loading" | "error" | "ready";
  songs: SongSummary[];
  retry: () => void;
}

export function usePersonSongs(role: "singer" | "acarya", id: string): PersonSongs {
  const [attempt, setAttempt] = useState(0);
  const { index, songMap } = useSongMap(attempt);
  const byPerson = useAsync(role === "singer" ? loadSongsByPerformer : loadSongsByComposer, [role, attempt]);

  const songs = useMemo(() => (byPerson.status === "ready" ? pickRows(byPerson.data[id] ?? [], songMap) : []), [byPerson, id, songMap]);
  const sources = [index.status, byPerson.status];
  return {
    status: sources.includes("error") ? "error" : sources.includes("loading") ? "loading" : "ready",
    songs,
    retry: () => setAttempt((n) => n + 1),
  };
}
