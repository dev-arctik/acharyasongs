// apps/mobile/src/features/player/PlayCollectionButton.tsx
// "Play this whole thing": saved songs, a singer's songs, an acarya's works. How the queue is built lives in the shared usePlayCollection.

import { usePlayCollection, type PlayCollectionOptions } from "@acharyasongs/client";

import Button from "../../components/Button";

interface Props extends PlayCollectionOptions {
  label?: string;
}

function PlayCollectionButton({ label = "Play", ...collection }: Props) {
  const { start, busy, canPlay } = usePlayCollection(collection);
  if (!canPlay) return null;
  return <Button label={busy ? "Starting…" : label} disabled={busy} onPress={() => void start()} />;
}

export default PlayCollectionButton;
