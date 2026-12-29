// apps/web/src/features/player/useQuickShuffle.ts
// The web's shuffle: the shared useShuffle, plus opening the lyrics of what is now playing, because the text is the product.

import { useNavigate } from "react-router";

import { useShuffle, type QuickShuffle } from "@acharyasongs/client";

export function useQuickShuffle(): QuickShuffle {
  const navigate = useNavigate();
  return useShuffle((songSlug) => navigate(`/songs/${songSlug}`));
}
