// apps/mobile/src/features/updates/UpdateBanner.tsx
// Says on the home page that a newer version is out. Skipping hides this version only; the next one is announced again.

import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Button from "../../components/Button";
import Chip from "../../components/Chip";
import { useTheme } from "../../theme/useTheme";
import { checkWhenDue, downloadUpdate, skipVersion, useUpdateOffer } from "./updates";

function UpdateBanner() {
  const { colors } = useTheme();
  const release = useUpdateOffer();
  useEffect(checkWhenDue, []);
  if (!release) return null;

  return (
    <View accessibilityRole="alert" style={[styles.box, { backgroundColor: colors["surface-accent"] }]}>
      <AppText variant="h2">Version {release.version} is available</AppText>
      <AppText tone="muted">Install it over this one. Your saved songs and singers stay.</AppText>
      <View style={styles.actions}>
        <Button label="Download" onPress={() => downloadUpdate(release)} />
        <Chip label="Skip this version" selected={false} onPress={() => skipVersion(release.version)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space(4), gap: space(2), borderRadius: radius.lg },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space(3), marginTop: space(2) },
});

export default UpdateBanner;
