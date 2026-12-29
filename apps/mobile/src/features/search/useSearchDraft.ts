// apps/mobile/src/features/search/useSearchDraft.ts
// What is typed in a search box, and the calmer copy of it that is searched for.

import { useEffect, useState } from "react";

/** Long enough to skip the letters in between, short enough to feel immediate. */
const TYPING_PAUSE_MS = 200;

export function useSearchDraft() {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(draft), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [draft]);
  return { draft, setDraft, query };
}
