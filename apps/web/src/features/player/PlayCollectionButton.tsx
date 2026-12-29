// apps/web/src/features/player/PlayCollectionButton.tsx
// One button for "play this whole thing" — a book, an acarya's works, a singer's songs, your saved songs.
// Shared so every collection starts a queue the same way, and so the disabled and empty cases are handled once rather than in five places. How the queue is built and extended lives in the shared usePlayCollection.

import { usePlayCollection, type PlayCollectionOptions } from "@acharyasongs/client";

import { PlayIcon } from "../../components/icons";

interface Props extends PlayCollectionOptions {
  label?: string;
}

function PlayCollectionButton({ label = "Play", ...collection }: Props) {
  const { start, busy, canPlay } = usePlayCollection(collection);
  if (!canPlay) return null;

  return (
    <button
      type="button"
      onClick={() => void start()}
      disabled={busy}
      aria-busy={busy}
      className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-accent px-7 text-h2 text-on-accent transition-transform duration-[90ms] ease-press hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
    >
      <PlayIcon size="md" />
      {busy ? "Starting…" : label}
    </button>
  );
}

export default PlayCollectionButton;
