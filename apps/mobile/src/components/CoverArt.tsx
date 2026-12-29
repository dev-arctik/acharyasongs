// apps/mobile/src/components/CoverArt.tsx
// A song's, mood's or songbook's picture: a stable colour, the song's theme artwork over it, and its painted cover over that. A slow or missing picture leaves the layer beneath, so a tile is never blank.
// Decorative: the title is always written beside it, so screen readers skip it.

import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import { corpusUrl, useSongCover } from "@acharyasongs/client";
import { fallbackArt, type SongTheme } from "@acharyasongs/core";
import { radius } from "@acharyasongs/tokens";

interface Props {
  slug: string;
  /** Left out for something with no theme of its own, which gets one that stays the same. */
  theme?: SongTheme;
  size: number;
}

function CoverArt({ slug, theme, size }: Props) {
  const cover = useSongCover(slug);
  // Remembered by address, so a list row reused for another song does not inherit the last one's failure.
  const [failed, setFailed] = useState<string | null>(null);
  const { hue, light, theme: ownTheme } = fallbackArt(slug);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: size, height: size, backgroundColor: `hsl(${hue}, 48%, ${light}%)` }]}
    >
      <Image source={{ uri: corpusUrl(`art/${theme ?? ownTheme}.jpg`) }} style={StyleSheet.absoluteFill} resizeMethod="resize" />
      {cover && cover !== failed && (
        <Image source={{ uri: cover }} onError={() => setFailed(cover)} style={StyleSheet.absoluteFill} resizeMethod="resize" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: radius.md, overflow: "hidden" },
});

export default CoverArt;
