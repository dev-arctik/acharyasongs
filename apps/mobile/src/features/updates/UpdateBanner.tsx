// apps/mobile/src/features/updates/UpdateBanner.tsx
// Says on the home page that a newer version is out. Skipping hides this version only; the next one is announced again.

import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import { useTheme } from "../../theme/useTheme";
import UpdateAction from "./UpdateAction";
import { skipVersion, useUpdateOffer, watchForUpdates } from "./updates";

function UpdateBanner() {
  const { colors } = useTheme();
  const release = useUpdateOffer();
  useEffect(watchForUpdates, []);
  if (!release) return null;

  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: colors["surface-accent"] }]}>
      <AppText variant="h2">Version {release.version} is available</AppText>
      <AppText tone="muted">Your saved songs, playlists and singers stay.</AppText>
      <UpdateAction release={release} onSkip={() => skipVersion(release.version)} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space(4), gap: space(2), borderRadius: radius.lg },
});

export default UpdateBanner;
