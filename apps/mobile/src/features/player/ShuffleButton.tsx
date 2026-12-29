// apps/mobile/src/features/player/ShuffleButton.tsx
// Shuffles a set of songs, leaning toward the listener's singers, and opens the lyrics of the first one.

import type { QueueSource, SongSummary } from "@acharyasongs/core";

import Chip from "../../components/Chip";
import { useLyricsShuffle } from "./useLyricsShuffle";

interface Props {
  songs: readonly SongSummary[];
  source: QueueSource;
}

function ShuffleButton({ songs, source }: Props) {
  const { shuffle, pending, ready } = useLyricsShuffle();
  const busy = pending !== null || !ready;
  return <Chip label={pending ? "Starting…" : "Shuffle"} selected={false} disabled={busy} onPress={() => void shuffle(songs, source)} />;
}

export default ShuffleButton;
