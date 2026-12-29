// packages/client/src/browse/useCollection.ts
// One ready-made list (temple songs, prayers, ashtakams) joined to its songs.

import { useMemo, useState } from "react";

import { collectionSections, type Collection, type CollectionSection } from "@acharyasongs/core";

import { loadCollections } from "../data/corpus";
import { useAsync } from "../data/useAsync";
import { useSongMap } from "./useSongMap";

export interface CollectionPage {
  status: "loading" | "error" | "missing" | "ready";
  collection: Collection | null;
  sections: CollectionSection[];
  retry: () => void;
}

export function useCollection(id: string): CollectionPage {
  const [attempt, setAttempt] = useState(0);
  const lists = useAsync(loadCollections, [attempt]);
  const { index, songMap } = useSongMap(attempt);
  const collection = lists.status === "ready" ? (lists.data.find((c) => c.id === id) ?? null) : null;
  const sections = useMemo(() => (collection ? collectionSections(collection, songMap) : []), [collection, songMap]);
  const sources = [lists.status, index.status];
  const status = sources.includes("error") ? "error" : sources.includes("loading") ? "loading" : collection ? "ready" : "missing";
  return { status, collection, sections, retry: () => setAttempt((n) => n + 1) };
}
