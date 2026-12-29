// apps/mobile/src/features/updates/UpdateAction.tsx
// The Update button and everything it turns into: a progress bar while the new version downloads, and another way when that fails. Shared by Home's banner and the About page.

import { StyleSheet, View } from "react-native";

import { downloadSize, type AppRelease } from "@acharyasongs/core";
import { radius, space } from "@acharyasongs/tokens";

import AppText from "../../components/AppText";
import Button from "../../components/Button";
import Chip from "../../components/Chip";
import { useTheme } from "../../theme/useTheme";
import { cancelUpdate, installUpdate, openInBrowser, useUpdateProgress } from "./updates";

interface Props {
  release: AppRelease;
  onSkip?: () => void;
}

function UpdateAction({ release, onSkip }: Props) {
  const { colors } = useTheme();
  const progress = useUpdateProgress();
  const { apk } = release;

  if (!apk) {
    return (
      <View style={styles.actions}>
        <Button label="Download" onPress={() => openInBrowser(release)} />
        {onSkip && <Chip label="Skip this version" selected={false} onPress={onSkip} />}
      </View>
    );
  }

  if (progress.step === "downloading" || progress.step === "checking") {
    const percent = progress.step === "downloading" ? progress.percent : 100;
    return (
      <View style={styles.block}>
        <AppText>{progress.step === "downloading" ? `Downloading, ${percent}% of ${downloadSize(apk.sizeBytes)}` : "Opening Android's update screen…"}</AppText>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Update download"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={[styles.track, { backgroundColor: colors["border-interactive"] }]}
        >
          <View style={[styles.fill, { width: `${percent}%`, backgroundColor: colors.accent }]} />
        </View>
        {progress.step === "downloading" && <View style={styles.actions}><Chip label="Cancel" selected={false} onPress={cancelUpdate} /></View>}
      </View>
    );
  }

  const failed = progress.step === "failed";
  return (
    <View style={styles.block}>
      {failed && <AppText accessibilityLiveRegion="polite">The update did not download. Check your internet and free space, then try again.</AppText>}
      <View style={styles.actions}>
        <Button label={failed ? "Try again" : `Update · ${downloadSize(apk.sizeBytes)}`} accessibilityLabel={failed ? undefined : `Update to version ${release.version}, ${downloadSize(apk.sizeBytes)}`} onPress={() => void installUpdate(release)} />
        {failed ? <Chip label="Use the browser" selected={false} onPress={() => openInBrowser(release)} /> : onSkip && <Chip label="Skip this version" selected={false} onPress={onSkip} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space(3), marginTop: space(2) },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space(3) },
  track: { height: space(1), borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: "100%" },
});

export default UpdateAction;
