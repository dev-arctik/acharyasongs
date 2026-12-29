// packages/client/src/listener/useSavedSong.ts
// The save button of one song, wherever it is drawn. Saving records who sings the song, which only its own file knows, so a row that has just the title can still save it properly.

import { loadSong } from "../data/corpus";
import { useListener } from "./ListenerProvider";

export function useSavedSong(slug: string): { saved: boolean; toggle: () => void } {
  const { isLiked, toggleLike } = useListener();
  const saved = isLiked(slug);
  const toggle = () => {
    if (saved) return toggleLike(slug, []);
    // If the file cannot be read, the song is still saved; only the hint about its singers is lost.
    void loadSong(slug).then((song) => song.recordings.map((r) => r.performerId), () => []).then((singers) => toggleLike(slug, singers));
  };
  return { saved, toggle };
}
