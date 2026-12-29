// apps/mobile/src/components/SingerPortrait.tsx
// A singer's round portrait, or their initials on a stable colour when there is no photo or it fails to load.
// Decorative: the name is always written beside it.

import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import { corpusUrl } from "@acharyasongs/client";
import { fallbackArt, initials } from "@acharyasongs/core";

import AppText from "./AppText";

interface Props {
  id: string;
  name: string;
  photoUrl: string | null | undefined;
  size: number;
}

function SingerPortrait({ id, name, photoUrl, size }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  const { hue, light } = fallbackArt(id);
  const photo = photoUrl ? corpusUrl(photoUrl) : null;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: size, height: size, borderRadius: size / 2, backgroundColor: `hsl(${hue}, 48%, ${light}%)` }]}
    >
      {photo && photo !== failed ? (
        <Image source={{ uri: photo }} onError={() => setFailed(photo)} style={StyleSheet.absoluteFill} resizeMethod="resize" />
      ) : (
        <AppText variant="h2" allowFontScaling={false} style={styles.initials}>{initials(name)}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  // The backing colour is dark in both themes, so the letters stay white in day mode too.
  initials: { color: "#ffffff" },
});

export default SingerPortrait;
