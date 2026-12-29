// apps/mobile/src/components/CoverArt.tsx
// A song's or songbook's picture: its painted cover, or its theme's artwork where it has none. A stable colour lies beneath, so a tile is never blank while its picture loads.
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
  /** Without rounded corners, for one of several in a frame. */
  square?: boolean;
}

function CoverArt({ slug, theme, size, square = false }: Props) {
  const cover = useSongCover(slug);
  // Remembered by address, so a list row reused for another song does not inherit the last one's failure.
  const [failed, setFailed] = useState<string | null>(null);
  const { hue, light, theme: ownTheme } = fallbackArt(slug);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: size, height: size, borderRadius: square ? 0 : radius.sm, backgroundColor: `hsl(${hue}, 48%, ${light}%)` }]}
    >
      {cover && cover !== failed && <Image source={{ uri: cover }} onError={() => setFailed(cover)} style={StyleSheet.absoluteFill} resizeMethod="resize" />}
      {(cover === null || (cover && cover === failed)) && <Image source={{ uri: corpusUrl(`art/${theme ?? ownTheme}.jpg`) }} style={StyleSheet.absoluteFill} resizeMethod="resize" />}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: "hidden" },
});

export default CoverArt;
