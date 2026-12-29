// apps/mobile/src/features/player/useLyricsShuffle.ts
// The phone's shuffle: the shared useShuffle, plus opening the lyrics of what is now playing, because the text is the product.

import { useRouter } from "expo-router";

import { useShuffle, type QuickShuffle } from "@acharyasongs/client";

export function useLyricsShuffle(): QuickShuffle {
  const router = useRouter();
  return useShuffle((slug) => router.push({ pathname: "/songs/[slug]", params: { slug } }));
}
